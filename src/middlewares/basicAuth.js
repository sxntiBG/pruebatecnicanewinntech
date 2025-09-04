/**
 * Middleware de autenticación básica para proteger endpoints de escritura/borrado.
 * Usa ADMIN_USER y ADMIN_PASS de variables de entorno.
 */
export function basicAuth(req, res, next) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Voting API"')
    return res.status(401).json({ message: 'Autenticación requerida' })
  }
  const base64 = header.replace('Basic ', '')
  let decoded = ''
  try {
    decoded = Buffer.from(base64, 'base64').toString('utf8')
  } catch {
    return res.status(400).json({ message: 'Encabezado Authorization inválido' })
  }
  const [user, pass] = decoded.split(':')
  if (user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS) {
    return next()
  }
  res.set('WWW-Authenticate', 'Basic realm="Voting API"')
  return res.status(401).json({ message: 'Credenciales inválidas' })
}