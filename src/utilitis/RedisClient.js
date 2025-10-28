const redis = require("redis");

const client = redis.createClient({
    socket: {
        host: 'redis-18115.crce179.ap-south-1-1.ec2.redns.redis-cloud.com',
        port: 18115
    },
    username: 'default',
    password: 'JYvZMSjL2ZRLlfu8AFuXgNz9AhQUpflg'
});

client.on("error", (err) => console.error("❌ Redis Error:", err));

(async () => {
    await client.connect();
})();

module.exports = client;