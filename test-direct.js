
async function test() {
    try {
        console.log("Fetching directly...");
        const res = await fetch("https://api.coindesk.com/v1/bpi/currentprice.json");
        console.log("Direct Status:", res.status);
        console.log("Direct Text:", (await res.text()).substring(0, 100));
    } catch (e) {
        console.error("Direct Error:", e);
        if (e.cause) console.error("Cause:", e.cause);
    }
}
test();
