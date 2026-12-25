

module.exports = io => {
    io.on('connection', socket => {
        console.log('New socket connection');

        let currentCode = null;

        socket.on('move', function(move) {
            if (currentCode === null) return;
            console.log('move detected')

            io.to(currentCode).emit('newMove', move);
        });
        
        socket.on('joinGame', function(data) {

            // Ignore malformed payloads and prevent one socket from joining multiple rooms.
            if (currentCode !== null || !data || typeof data !== 'object' ||
                typeof data.code !== 'string' || !data.code.trim() || data.code.length > 128) {
                return;
            }

            currentCode = data.code;
            socket.join(currentCode);
            if (!Object.prototype.hasOwnProperty.call(games, currentCode)) {
                games[currentCode] = true;
                return;
            }
            
            io.to(currentCode).emit('startGame');
        });

        socket.on('disconnect', function() {
            console.log('socket disconnected');

            if (currentCode) {
                io.to(currentCode).emit('gameOverDisconnect');
                delete games[currentCode];
            }
        });

    });
};