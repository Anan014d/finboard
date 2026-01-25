
async function test() {
    try {
        console.log("Fetching coindesk...");
        await fetch("https://api.coindesk.com/v1/bpi/currentprice.json").catch(e => console.log("Coindesk failed"));

        console.log("Fetching coincap...");
        const res = await fetch("https://api.coincap.io/v2/assets");
        console.log("Coincap Status:", res.status);
    } catch (e) {
        console.error("Coincap Error:", e);
    }
}
test();
