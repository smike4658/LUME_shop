import {
    ExecArgs,
} from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";

export default async function getApiKey({ container }: ExecArgs) {
    const query = container.resolve(ContainerRegistrationKeys.QUERY);

    const { data: apiKeys } = await query.graph({
        entity: "api_key",
        fields: ["token", "title", "type"],
        filters: {
            type: "publishable",
            title: "Webshop",
        },
    });

    if (apiKeys.length > 0) {
        console.log("Found API Keys:");
        apiKeys.forEach(k => console.log(`${k.title} (${k.type}): ${k.token}`));
    } else {
        console.log("No Webshop Publishable API Key found.");
    }
}
