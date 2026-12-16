import {createServer} from 'node:http';

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Port must be a valid TCP port");
}

const server =
    createServer((request, response) => {

        const url = new URL(request.url, `http://127.0.0.1:${port}`)

        if (url.pathname === '/') {
            response.writeHead(200, {'Content-Type': 'text/plain'});
            response.end('Server is running...');
            return
        }

        if (url.pathname === '/hello') {
            if(request.method !== 'GET') {
                response.writeHead(405, {'Content-Type': 'application/json', 'Allow': 'GET'});
                response.end(JSON.stringify({'error': 'Method Not Allowed'}));
                return;
            }

            const name = url.searchParams.get('name') || 'guest';
            response.writeHead(200, {'Content-Type': 'text/plain'});
            response.end(`Hello, ${name}!`);
            return;
        }

        if (url.pathname === '/api/status') {
            if (request.method !== 'GET') {
                response.writeHead(405, {'Content-Type': 'application/json', 'Allow': 'GET'});
                response.end(JSON.stringify({'error': 'Method Not Allowed'}));
                return;
            }

            response.writeHead(200, {'Content-Type': 'application/json'});
            response.end(JSON.stringify({status: 'ok', version: `${process.version}`}));
            return;
        }

        response.writeHead(404, {'Content-Type': 'text/plain'});
        response.end('Not Found');
    });


server.listen(port, "127.0.0.1", () => {
    console.log("Server running on port: " + port);
});