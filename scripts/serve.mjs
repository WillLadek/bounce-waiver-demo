import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.mjs', ['app.mjs', 'text/javascript; charset=utf-8']],
  ['/model.mjs', ['model.mjs', 'text/javascript; charset=utf-8']],
])
const port = Number(process.env.PORT || 4173)
createServer(async (request, response) => {
  const file = files.get(new URL(request.url, 'http://localhost').pathname)
  if (!file || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404).end('Not found')
    return
  }
  try {
    const content = await readFile(new URL('../docs/' + file[0], import.meta.url))
    response.writeHead(200, { 'Content-Type': file[1] }).end(request.method === 'HEAD' ? undefined : content)
  } catch {
    response.writeHead(500).end('Unable to load the demo')
  }
}).listen(port, '127.0.0.1', () => console.log('Demo available at http://127.0.0.1:' + port))
