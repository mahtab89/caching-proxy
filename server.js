const express = require("express");
const axios = require("axios");
const yargs = require("yargs");

const app = express();
const cache = new Map();

if (process.argv.includes("--clear-cache")) {
    cache.clear();
    console.log("cache cleared!");
    process.exit();
}

const argv = yargs(process.argv.slice(2))
    .option("port", { type: "number", default: 3000 })
    .option("origin", { type: "string", demandOption: true }).argv;

const PORT = argv.port;
const ORIGIN = argv.origin;

app.use(async (req, res) => {
    const key = req.originalUrl;

    if (cache.has(key)) {
        console.log(`[HIT] ${key}`);
        return res.set("X-Cache", "HIT").send(cache.get(key));
    }

    try {
        const response = await axios.get(ORIGIN + key);

        const data = response.data;

        cache.set(key, data);

        console.log(`[MISS] ${key}`);
        res.set("X-Cache", "MISS").send(data);
    } catch (err) {
        console.log(`[ERROR] ${key}`);
        res.status(500).send("Error fetching data");
    }
});
app.listen(PORT, () => console.log(`server is running on port ${PORT}`));
