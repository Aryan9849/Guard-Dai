import { Client } from "../models/client.model.js";

export const createClient = async ({
    fullname,
    email,
    phone,
    password,
    address
}) => {
    const { firstname, lastname } = fullname;

    if (!firstname || !email || !phone || !password) {
        throw new Error("All Fields are required !");
    }

    const client = await Client.create({
        fullname: {
            firstname,
            lastname
        },
        email,
        phone,
        password,
        address
    });

    return client;
};
