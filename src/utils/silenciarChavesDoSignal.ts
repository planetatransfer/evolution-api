/**
 * PLANETA · a libsignal imprime a sessão Signal INTEIRA no console (16/09/2026).
 *
 * `node_modules/libsignal/src/session_record.js` faz, por exemplo,
 * `console.info("Closing session:", session)`. O objeto sai com
 * `ephemeralKeyPair.privKey`, `rootKey` e `remoteIdentityKey`, e foi parar nos
 * logs de deploy da Railway: 2 vezes em 11 minutos na imagem F, 2 em 4 minutos
 * na G. Não depende de `LOG_BAILEYS`, porque não passa pelo logger do Baileys.
 *
 * O filtro mora aqui, e não num patch da libsignal, porque o build do fork faz
 * `npm ci` e um patch em `node_modules` se perderia. Ele não muda nada na
 * sessão: só troca a linha por uma versão sem o objeto, e mantém o evento no
 * log (abrir e fechar sessão continua visível, sem a chave).
 *
 * Só entram as quatro chamadas que imprimem a sessão (session_record.js:270,
 * :273, :281 e :301). O resto do console passa como sempre passou.
 */

const PREFIXOS_COM_SESSAO = [
  'Closing session',
  'Opening session',
  'Removing old closed session',
  'Session already closed',
];

const METODOS = ['log', 'info', 'warn', 'error', 'debug'] as const;

const INSTALADO = Symbol.for('planeta.silenciarChavesDoSignal');

export function imprimeSessaoDoSignal(args: unknown[]): boolean {
  const primeiro = args[0];
  return (
    args.length > 1 &&
    typeof primeiro === 'string' &&
    PREFIXOS_COM_SESSAO.some((prefixo) => primeiro.startsWith(prefixo))
  );
}

export function instalarFiltroDoSignal(alvo: Console = console): void {
  const marcado = alvo as unknown as Record<symbol, boolean>;
  if (marcado[INSTALADO]) return;
  marcado[INSTALADO] = true;

  for (const metodo of METODOS) {
    const original = alvo[metodo].bind(alvo);
    alvo[metodo] = (...args: unknown[]) => {
      if (imprimeSessaoDoSignal(args)) {
        const rotulo = String(args[0]).replace(/:\s*$/, '');
        original(`${rotulo} (sessão Signal omitida do log)`);
        return;
      }
      original(...args);
    };
  }
}

instalarFiltroDoSignal();
