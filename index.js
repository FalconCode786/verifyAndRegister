const sdk = require("node-appwrite");

module.exports = async function (context) {
  const client = new sdk.Client()
    .setEndpoint(context.env.APPWRITE_ENDPOINT)
    .setProject(context.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(context.env.APPWRITE_API_KEY);

  const databases = new sdk.Databases(client);

  const body = JSON.parse(context.req.body);
  const { role, email, uniqueId, meterSerial } = body;

  const dbId = context.env.SMARTNET_DB;
  const officersCol = context.env.OFFICERS_COLLECTION;
  const consumersCol = context.env.CONSUMERS_COLLECTION;

  if (role === "officer") {
    if (!email.endsWith("@disco.gov.pk")) {
      return context.res.json({ error: "Invalid officer email domain" }, 403);
    }

    const result = await databases.listDocuments(dbId, officersCol, [
      sdk.Query.equal("employeeId", uniqueId),
    ]);

    if (result.total === 0) {
      return context.res.json({ error: "Officer not found" }, 404);
    }
  } else if (role === "consumer") {
    const queries = [sdk.Query.equal("consumerNumber", uniqueId)];
    if (meterSerial) {
      queries.push(sdk.Query.equal("meterSerial", meterSerial));
    }

    const result = await databases.listDocuments(dbId, consumersCol, queries);

    if (result.total === 0) {
      return context.res.json({ error: "Consumer not found" }, 404);
    }
  } else {
    return context.res.json({ error: "Invalid role" }, 400);
  }

  return context.res.json({ ok: true }, 200);
};
