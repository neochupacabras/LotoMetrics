"""
Importador de resultados de loterias (Lotofacil e Mega-Sena) da API da Caixa
para PostgreSQL.

Modos de uso
------------

1) Carga historica completa (rodar uma vez, manualmente, por loteria):
   python importador.py --loteria lotofacil --modo backfill --inicio 1 --fim 3713
   python importador.py --loteria megasena --modo backfill --inicio 1 --fim 3019

2) Execucao incremental (a que vai para o agendador/Task Scheduler):
   python importador.py
   (modo padrao = incremental; busca, para cada loteria cadastrada, do
    proximo numero depois do ultimo salvo no banco ate o concurso mais
    recente disponivel na API. Seguro de rodar repetidas vezes: se nao
    houver concurso novo, nao faz nada.)

3) Importar/corrigir um concurso especifico:
   python importador.py --loteria megasena --modo unico --numero 2935

4) Gravar um concurso a partir de um JSON (formato da API da Caixa), quando
   a Caixa e o espelho estao sem o resultado:
   python importador.py --loteria supersete --modo arquivo --arquivo dados/manuais/supersete-925.json

Configuracao do banco via variaveis de ambiente:
   PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD
(ou edite os valores padrao em DB_CONFIG abaixo)
"""

import argparse
import json
import logging
import os
import sys
import time
from datetime import date, datetime
from typing import Optional

import psycopg2
import requests

BASE_URL = "https://servicebus2.caixa.gov.br/portaldeloterias/api"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; ProjetoLoterias/1.0)",
    "Accept": "application/json",
}
# Fonte alternativa (espelho nao oficial), usada so quando a API da Caixa falha.
# Em 10/2026 a Caixa passou a devolver 500 para o Super Sete (erro interno de
# SharePoint no servidor deles); o espelho continuou servindo os resultados.
# Desde 27/11/2026 a Caixa devolve 403 para os servidores do GitHub Actions em
# todas as loterias, entao o espelho vale para todas. Fora de la (PC) a Caixa
# segue respondendo e continua sendo a fonte usada.
URL_FALLBACK = "https://loteriascaixa-api.herokuapp.com/api"
TIMEOUT_SEGUNDOS = 10
TIMEOUT_NOTIFICACOES = 65  # maxDuration=60 no lado do Next.js
INTERVALO_ENTRE_CHAMADAS = 1.0
MAX_TENTATIVAS = 3
SITE_URL = os.environ.get("SITE_URL", "https://lotoanalitica.com.br").rstrip("/")

LOTERIAS_CODIGO_API = {
    "lotofacil": "lotofacil",
    "megasena":  "megasena",
    "quina":     "quina",
    "lotomania":  "lotomania",
    "diadesorte":     "diadesorte",
    "maismilionaria": "maismilionaria",
    "timemania":     "timemania",
    "duplasena":  "duplasena",
    "supersete":  "supersete",
}

DB_CONFIG = {
    "host": os.environ.get("PGHOST", "localhost"),
    "port": os.environ.get("PGPORT", "5432"),
    "dbname": os.environ.get("PGDATABASE", "loterias"),
    "user": os.environ.get("PGUSER", "postgres"),
    "password": os.environ.get("PGPASSWORD", ""),
    # SSL obrigatório para conexão via pooler do Supabase (porta 6543)
    # PGUSER deve ser no formato postgres.PROJECTREF para o pooler identificar o tenant
    "sslmode": os.environ.get("PGSSLMODE", "require"),
}
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("importador_loterias.log", encoding="utf-8"),
        logging.StreamHandler(sys.stdout),
    ],
)
log = logging.getLogger(__name__)


def conectar_banco():
    return psycopg2.connect(**DB_CONFIG)


def _normalizar_time(nome: Optional[str]) -> Optional[str]:
    """O espelho manda "FLAMENGO /RJ"; a Caixa (e o banco) alinham a UF na
    coluna 18: "FLAMENGO         /RJ". Sem isso o mesmo time viraria dois."""
    if not nome or "/" not in nome:
        return nome
    time_, _, uf = nome.rpartition("/")
    return f"{time_.strip():<17}/{uf.strip()}"


def _espelho_completo(d: Optional[dict]) -> bool:
    """O incremental nao regrava concurso ja salvo, entao um resultado ainda
    sem o rateio ficaria incompleto para sempre. A faixa mais baixa sempre tem
    ganhadores: se nenhuma tem, o rateio ainda nao saiu."""
    if not d or d.get("concurso") is None or not d.get("data") or not d.get("dezenas"):
        return False
    if d.get("loteria") == "duplasena" and len(d["dezenas"]) != 12:
        return False  # dois sorteios de 6 numa lista so (ver _normalizar_fallback)
    return any((f.get("ganhadores") or 0) > 0 for f in d.get("premiacoes") or [])


def _normalizar_fallback(d: dict) -> dict:
    """Converte a resposta do espelho para o formato da API da Caixa."""
    local = d.get("local") or ""
    local_sorteio, _, municipio = local.partition(" em ")
    dezenas = d.get("dezenas") or []
    segundo_sorteio = None
    if d.get("loteria") == "duplasena":
        # O espelho junta os dois sorteios numa lista so (6 + 6).
        dezenas, segundo_sorteio = dezenas[:6], dezenas[6:]
    return {
        "numero": d.get("concurso"),
        "dataApuracao": d.get("data"),
        "listaDezenas": dezenas,
        "listaDezenasSegundoSorteio": segundo_sorteio,
        "dezenasSorteadasOrdemSorteio": d.get("dezenasOrdemSorteio"),
        "acumulado": d.get("acumulou", False),
        "localSorteio": local_sorteio,
        "nomeMunicipioUFSorteio": municipio,
        "valorArrecadado": d.get("valorArrecadado"),
        "valorAcumuladoProximoConcurso": d.get("valorAcumuladoProximoConcurso"),
        "valorEstimadoProximoConcurso": d.get("valorEstimadoProximoConcurso"),
        "dataProximoConcurso": d.get("dataProximoConcurso"),
        "nomeTimeCoracaoMesSorte": d.get("mesSorte") or _normalizar_time(d.get("timeCoracao")),
        "trevosSorteados": d.get("trevos"),
        "listaRateioPremio": [
            {
                "faixa": f.get("faixa"),
                "descricaoFaixa": f.get("descricao"),
                "numeroDeGanhadores": f.get("ganhadores", 0),
                "valorPremio": f.get("valorPremio", 0),
            }
            for f in d.get("premiacoes") or []
        ],
    }


# Vao para job_runs.details. "sem_fonte" (nenhuma fonte respondeu) marca a
# execucao como "partial", que o /admin mostra como alerta. Usar o espelho
# nao e falha (a Caixa devolve erro para o Super Sete desde 10/2026), so fica
# registrado. Espelho desatualizado (11/2026: Caixa e espelho sem o Super Sete
# 925) nao da pra detectar aqui; o frescor do /admin pega pela data do
# proximo sorteio (lib/admin/frescor.ts).
loterias_sem_fonte: set = set()
loterias_via_espelho: set = set()


def buscar_resultado_api(loteria_codigo: str, numero: Optional[int] = None) -> Optional[dict]:
    dados = _buscar_url(f"{BASE_URL}/{loteria_codigo}" + (f"/{numero}" if numero is not None else ""))
    if dados is None:
        log.warning("API da Caixa falhou para %s; tentando fonte alternativa.", loteria_codigo)
        alt = _buscar_url(f"{URL_FALLBACK}/{loteria_codigo}/{numero if numero is not None else 'latest'}")
        if _espelho_completo(alt):
            dados = _normalizar_fallback(alt)
            loterias_via_espelho.add(loteria_codigo)
        elif alt:
            # A fonte respondeu, so nao tem tudo ainda: a proxima execucao
            # tenta de novo. Nao conta como "sem fonte".
            log.warning("Espelho ainda sem o resultado completo de %s.", loteria_codigo)
            return None
    if dados is None:
        loterias_sem_fonte.add(loteria_codigo)
    return dados


def _buscar_url(url: str) -> Optional[dict]:
    for tentativa in range(1, MAX_TENTATIVAS + 1):
        try:
            resposta = requests.get(url, headers=HEADERS, timeout=TIMEOUT_SEGUNDOS)
        except requests.RequestException as erro:
            log.warning("Tentativa %d/%d falhou (%s): %s", tentativa, MAX_TENTATIVAS, url, erro)
            time.sleep(2 * tentativa)
            continue

        if resposta.status_code == 200:
            try:
                return resposta.json()
            except ValueError:
                log.error("Resposta nao e um JSON valido para %s", url)
                return None

        log.warning("Status %d em %s (tentativa %d/%d)", resposta.status_code, url, tentativa, MAX_TENTATIVAS)
        if resposta.status_code == 403:
            return None  # bloqueio por IP: insistir nao muda a resposta
        time.sleep(2 * tentativa)

    log.error("Falhou apos %d tentativas: %s", MAX_TENTATIVAS, url)
    return None


def parse_data(data_str: Optional[str]):
    if not data_str:
        return None
    return datetime.strptime(data_str, "%d/%m/%Y").date()


def parse_dezenas(lista):
    return [int(d) for d in lista] if lista else []


def sanitizar_texto(valor) -> Optional[str]:
    """Remove caracteres NUL (\x00) que o PostgreSQL rejeita em campos TEXT."""
    if valor is None:
        return None
    return str(valor).replace("\x00", "").replace("\u0000", "") or None


def obter_loteria_id(conn, codigo: str) -> int:
    with conn.cursor() as cur:
        cur.execute("SELECT id FROM loteria WHERE codigo = %s", (codigo,))
        linha = cur.fetchone()
        if not linha:
            raise RuntimeError(f"Loteria '{codigo}' nao cadastrada na tabela loteria (rode setup_banco.sql).")
        return linha[0]


def obter_ultimo_numero_salvo(conn, loteria_id: int) -> int:
    with conn.cursor() as cur:
        cur.execute("SELECT COALESCE(MAX(numero), 0) FROM concurso WHERE loteria_id = %s", (loteria_id,))
        return cur.fetchone()[0]


# Sorteios anteriores ao Real (1o/07/1994) vem da Caixa em cruzeiros reais
# (CR$). Na pratica so os concursos 1 a 28 da Quina. Converte para reais na
# taxa oficial (R$ 1 = CR$ 2.750), a mesma da migration
# 20261111000000_quina_cruzeiro_real.sql, para uma reimportacao nao trazer os
# valores antigos de volta.
DATA_INICIO_REAL = date(1994, 7, 1)
CRUZEIROS_REAIS_POR_REAL = 2750


def converter_moeda_antiga(valor, data_sorteio):
    if valor is None or data_sorteio is None or data_sorteio >= DATA_INICIO_REAL:
        return valor
    return round(float(valor) / CRUZEIROS_REAIS_POR_REAL, 2)


def salvar_concurso(conn, loteria_id: int, dados: dict) -> None:
    data_sorteio = parse_data(dados.get("dataApuracao"))
    with conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO concurso (
                loteria_id, numero, data_sorteio, dezenas, dezenas_ordem_sorteio,
                acumulado, local_sorteio, municipio_uf_sorteio,
                valor_arrecadado, valor_acumulado_proximo, valor_estimado_proximo,
                data_proximo_concurso, mes_sorte, trevos, dezenas_segundo_sorteio, atualizado_em
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, now())
            ON CONFLICT (loteria_id, numero) DO UPDATE SET
                data_sorteio = EXCLUDED.data_sorteio,
                dezenas = EXCLUDED.dezenas,
                dezenas_ordem_sorteio = EXCLUDED.dezenas_ordem_sorteio,
                acumulado = EXCLUDED.acumulado,
                local_sorteio = EXCLUDED.local_sorteio,
                municipio_uf_sorteio = EXCLUDED.municipio_uf_sorteio,
                valor_arrecadado = EXCLUDED.valor_arrecadado,
                valor_acumulado_proximo = EXCLUDED.valor_acumulado_proximo,
                valor_estimado_proximo = EXCLUDED.valor_estimado_proximo,
                data_proximo_concurso = EXCLUDED.data_proximo_concurso,
                mes_sorte = EXCLUDED.mes_sorte,
                trevos = EXCLUDED.trevos,
                dezenas_segundo_sorteio = EXCLUDED.dezenas_segundo_sorteio,
                atualizado_em = now()
            RETURNING id
            """,
            (
                loteria_id,
                dados.get("numero"),
                data_sorteio,
                parse_dezenas(dados.get("listaDezenas")),
                parse_dezenas(dados.get("dezenasSorteadasOrdemSorteio")),
                dados.get("acumulado", False),
                sanitizar_texto(dados.get("localSorteio")),
                sanitizar_texto(dados.get("nomeMunicipioUFSorteio")),
                converter_moeda_antiga(dados.get("valorArrecadado"), data_sorteio),
                converter_moeda_antiga(dados.get("valorAcumuladoProximoConcurso"), data_sorteio),
                converter_moeda_antiga(dados.get("valorEstimadoProximoConcurso"), data_sorteio),
                parse_data(dados.get("dataProximoConcurso")),
                sanitizar_texto(dados.get("nomeTimeCoracaoMesSorte")),  # campo exclusivo do Dia de Sorte / Timemania
                parse_dezenas(dados.get("trevosSorteados")),  # campo exclusivo da +Milionária
                parse_dezenas(dados.get("listaDezenasSegundoSorteio")),  # campo exclusivo da Dupla Sena
            ),
        )
        concurso_id = cur.fetchone()[0]

        cur.execute("DELETE FROM premiacao_faixa WHERE concurso_id = %s", (concurso_id,))
        for faixa in dados.get("listaRateioPremio", []) or []:
            cur.execute(
                """
                INSERT INTO premiacao_faixa (concurso_id, faixa, descricao_faixa, qtd_ganhadores, valor_premio)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    concurso_id,
                    faixa.get("faixa"),
                    faixa.get("descricaoFaixa"),
                    faixa.get("numeroDeGanhadores", 0),
                    converter_moeda_antiga(faixa.get("valorPremio", 0), data_sorteio),
                ),
            )
    conn.commit()


def importar_concurso(conn, loteria_codigo: str, loteria_id: int, numero: int) -> bool:
    dados = buscar_resultado_api(LOTERIAS_CODIGO_API[loteria_codigo], numero)
    if not dados or dados.get("numero") != numero:
        log.error("Concurso %d de %s nao retornou dados validos.", numero, loteria_codigo)
        return False
    salvar_concurso(conn, loteria_id, dados)
    log.info("Concurso %d de %s salvo/atualizado.", numero, loteria_codigo)
    return True


def importar_arquivo(conn, loteria_id: int, caminho: str) -> int:
    """Grava um concurso a partir de um JSON no formato da API da Caixa, para
    quando a Caixa e o espelho ficam sem o resultado.
    Quando a API voltar, rode --modo unico --numero N para trocar pelos dados
    oficiais (o incremental nao regrava um concurso que ja esta no banco)."""
    with open(caminho, encoding="utf-8") as f:
        dados = json.load(f)
    numero = dados.get("numero")
    if not isinstance(numero, int) or not dados.get("dataApuracao") or not dados.get("listaDezenas"):
        raise ValueError(f"{caminho}: faltam numero, dataApuracao ou listaDezenas.")
    salvar_concurso(conn, loteria_id, dados)
    return numero


def importar_intervalo(conn, loteria_codigo: str, inicio: int, fim: int) -> list:
    """Importa [inicio, fim] e devolve os numeros salvos com sucesso."""
    loteria_id = obter_loteria_id(conn, loteria_codigo)
    total = fim - inicio + 1
    sucesso = 0
    salvos = []
    for i, numero in enumerate(range(inicio, fim + 1), start=1):
        # Reconectar a cada 100 concursos para evitar timeout do pooler do Supabase
        if i > 1 and i % 100 == 1:
            try:
                conn.close()
            except Exception:
                pass
            conn = conectar_banco()
            loteria_id = obter_loteria_id(conn, loteria_codigo)
            log.info("Reconectado ao banco (concurso %d).", numero)

        for tentativa in range(1, 4):
            try:
                if importar_concurso(conn, loteria_codigo, loteria_id, numero):
                    sucesso += 1
                    salvos.append(numero)
                break
            except psycopg2.OperationalError as e:
                log.warning("Erro de conexao no concurso %d (tentativa %d/3): %s", numero, tentativa, e)
                try:
                    conn.close()
                except Exception:
                    pass
                time.sleep(5 * tentativa)
                conn = conectar_banco()
                loteria_id = obter_loteria_id(conn, loteria_codigo)

        if i % 50 == 0 or i == total:
            log.info("Progresso %s: %d/%d concursos processados (%d ok).", loteria_codigo, i, total, sucesso)
        time.sleep(INTERVALO_ENTRE_CHAMADAS)
    log.info("Backfill de %s concluido: %d/%d concursos importados com sucesso.", loteria_codigo, sucesso, total)
    return salvos


# Concursos novos desta execucao (modos incremental e unico), mandados pra
# /api/revalidar, que repassa as URLs ao IndexNow. O backfill fica de fora:
# reimportar milhares de concursos antigos nao e mudanca a anunciar.
concursos_novos: list = []


def importar_incremental(conn, loteria_codigo: str) -> bool:
    loteria_id = obter_loteria_id(conn, loteria_codigo)
    ultimo_salvo = obter_ultimo_numero_salvo(conn, loteria_id)

    dados_recentes = buscar_resultado_api(LOTERIAS_CODIGO_API[loteria_codigo])
    if not dados_recentes:
        log.error("Nao foi possivel obter o ultimo concurso de %s na API.", loteria_codigo)
        return False

    ultimo_disponivel = dados_recentes.get("numero")
    if ultimo_disponivel is None:
        log.error("Resposta da API para %s sem campo 'numero'.", loteria_codigo)
        return False

    if ultimo_salvo == 0:
        log.warning(
            "Nenhum concurso de %s no banco ainda. Rode antes o backfill "
            "(--modo backfill --inicio 1 --fim %d).",
            loteria_codigo, ultimo_disponivel,
        )
        return False

    if ultimo_disponivel <= ultimo_salvo:
        log.info(
            "%s ja esta em dia (ultimo salvo: %d, ultimo disponivel: %d).",
            loteria_codigo, ultimo_salvo, ultimo_disponivel,
        )
        return False

    log.info("%s: importando concursos %d a %d.", loteria_codigo, ultimo_salvo + 1, ultimo_disponivel)
    salvos = importar_intervalo(conn, loteria_codigo, ultimo_salvo + 1, ultimo_disponivel)
    concursos_novos.extend({"loteria": loteria_codigo, "numero": n} for n in salvos)
    return True


def invalidar_cache_site() -> None:
    """Avisa o site pra descartar o cache de resultados (getUltimoConcurso/
    getLoteriaPorCodigo em lib/queries.ts), senao a home/pagina de resultados
    continua mostrando o concurso anterior ate o cache expirar sozinho.
    Leva junto a lista de concursos novos, que o site repassa ao IndexNow."""
    token = os.environ.get("REVALIDAR_SECRET")
    if not token:
        log.warning("REVALIDAR_SECRET nao configurado; pulando invalidacao de cache do site.")
        return

    url = f"{SITE_URL}/api/revalidar"
    try:
        resposta = requests.post(
            url,
            headers={"Authorization": f"Bearer {token}"},
            json={"concursos": concursos_novos},
            timeout=TIMEOUT_SEGUNDOS,
        )
        if resposta.ok:
            log.info("Cache do site invalidado com sucesso (%s).", url)
        else:
            log.warning("Falha ao invalidar cache do site: HTTP %d - %s", resposta.status_code, resposta.text[:200])
    except requests.RequestException as e:
        log.warning("Erro ao chamar endpoint de revalidacao (%s): %s", url, e)


def disparar_notificacoes() -> None:
    """Fase 1 do plano de implementacao (13/09/2026, tarefa 1.4): avisa o
    site que ha concurso novo pra disparar e-mail de resultado dos jogos e
    alertas de acumulo na hora, em vez de esperar o cron diario de
    seguranca (app/api/cron/conferir). Reaproveita REVALIDAR_SECRET.
    Best-effort: uma falha aqui nunca derruba a importacao -- o cron
    diario cobre o mesmo concurso no dia seguinte (idempotente via
    notificacoes_enviadas)."""
    token = os.environ.get("REVALIDAR_SECRET")
    if not token:
        return  # ja logou warning em invalidar_cache_site()

    url = f"{SITE_URL}/api/eventos/concursos-novos"
    try:
        resposta = requests.post(url, headers={"Authorization": f"Bearer {token}"}, timeout=TIMEOUT_NOTIFICACOES)
        if resposta.ok:
            log.info("Notificacoes de concurso novo disparadas com sucesso (%s).", url)
        else:
            log.warning("Falha ao disparar notificacoes: HTTP %d - %s", resposta.status_code, resposta.text[:200])
    except requests.RequestException as e:
        log.warning("Erro ao chamar endpoint de notificacoes (%s): %s", url, e)


def registrar_job_run(status: str, iniciado_em: datetime, detalhes: Optional[dict] = None, erro: Optional[str] = None) -> None:
    """Fase 2 do Admin Control Center (docs/ADMIN_AUDIT.md): grava a execucao
    deste job em job_runs, a mesma tabela usada pelos cron jobs do Next.js,
    pra o /admin conseguir mostrar se o importador rodou e deu certo -- hoje
    esse e o processo mais critico do produto e o unico sem visibilidade
    nenhuma de fora do log local/GitHub Actions. Best-effort: uma conexao
    nova e curta, so pra esse insert; se falhar, so loga um warning e segue
    o script (nunca deve derrubar a importacao de resultados por causa de
    telemetria).
    """
    try:
        conn = conectar_banco()
        try:
            finalizado_em = datetime.now()
            duracao_ms = int((finalizado_em - iniciado_em).total_seconds() * 1000)
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO job_runs (job_name, status, started_at, finished_at, duration_ms, details, error)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        "importador_resultados",
                        status,
                        iniciado_em,
                        finalizado_em,
                        duracao_ms,
                        json.dumps(detalhes) if detalhes else None,
                        erro,
                    ),
                )
            conn.commit()
        finally:
            conn.close()
    except Exception as e:
        log.warning("Falha ao registrar job_run (nao critico): %s", e)


def main():
    parser = argparse.ArgumentParser(description="Importador de resultados de loterias da Caixa.")
    parser.add_argument("--loteria", choices=["lotofacil", "megasena", "quina", "lotomania", "diadesorte", "maismilionaria", "timemania", "duplasena", "supersete", "todas"], default="todas")
    parser.add_argument("--modo", choices=["incremental", "backfill", "unico", "arquivo"], default="incremental")
    parser.add_argument("--arquivo", help="JSON no formato da API da Caixa (modo arquivo)")
    parser.add_argument("--inicio", type=int, help="Numero inicial (modo backfill)")
    parser.add_argument("--fim", type=int, help="Numero final (modo backfill)")
    parser.add_argument("--numero", type=int, help="Numero do concurso (modo unico)")
    args = parser.parse_args()

    loterias = ["lotofacil", "megasena", "quina", "lotomania", "diadesorte", "maismilionaria", "timemania", "duplasena", "supersete"] if args.loteria == "todas" else [args.loteria]

    houve_atualizacao = False
    iniciado_em = datetime.now()

    conn = conectar_banco()
    try:
        for loteria_codigo in loterias:
            log.info("=== Processando %s (modo=%s) ===", loteria_codigo, args.modo)

            if args.modo == "incremental":
                if importar_incremental(conn, loteria_codigo):
                    houve_atualizacao = True

            elif args.modo == "backfill":
                if args.inicio is None or args.fim is None:
                    log.error("Modo backfill requer --inicio e --fim.")
                    sys.exit(1)
                importar_intervalo(conn, loteria_codigo, args.inicio, args.fim)

            elif args.modo == "unico":
                if args.numero is None:
                    log.error("Modo unico requer --numero.")
                    sys.exit(1)
                loteria_id = obter_loteria_id(conn, loteria_codigo)
                if importar_concurso(conn, loteria_codigo, loteria_id, args.numero):
                    houve_atualizacao = True
                    concursos_novos.append({"loteria": loteria_codigo, "numero": args.numero})

            elif args.modo == "arquivo":
                if args.loteria == "todas" or not args.arquivo:
                    log.error("Modo arquivo requer uma --loteria especifica e --arquivo.")
                    sys.exit(1)
                loteria_id = obter_loteria_id(conn, loteria_codigo)
                numero = importar_arquivo(conn, loteria_id, args.arquivo)
                log.info("Concurso %d de %s salvo a partir de %s.", numero, loteria_codigo, args.arquivo)
                houve_atualizacao = True
                concursos_novos.append({"loteria": loteria_codigo, "numero": numero})
    except Exception as e:
        registrar_job_run("failed", iniciado_em, detalhes={"modo": args.modo, "loterias": loterias}, erro=str(e))
        raise
    finally:
        conn.close()

    if houve_atualizacao:
        invalidar_cache_site()
        disparar_notificacoes()

    detalhes = {"modo": args.modo, "loterias": loterias, "houve_atualizacao": houve_atualizacao}
    if loterias_via_espelho:
        detalhes["via_espelho"] = sorted(loterias_via_espelho)
    if loterias_sem_fonte:
        detalhes["sem_fonte"] = sorted(loterias_sem_fonte)
    registrar_job_run(
        "partial" if loterias_sem_fonte else "success",
        iniciado_em,
        detalhes=detalhes,
        erro=f"Nenhuma fonte respondeu para: {', '.join(sorted(loterias_sem_fonte))}" if loterias_sem_fonte else None,
    )
    # Deixa a execucao vermelha (o GitHub avisa por e-mail). Em 11/2026 ela
    # ficou semanas verde sem importar nada.
    if loterias_sem_fonte:
        log.error("Sem fonte para: %s", ", ".join(sorted(loterias_sem_fonte)))
        sys.exit(1)


if __name__ == "__main__":
    main()
