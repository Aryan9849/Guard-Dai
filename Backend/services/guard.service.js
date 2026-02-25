import { Guard } from "../models/guard.model.js";

export const createGuard = async ({
    fullname,
    email,
    password,
    phone,
    status,
    experience,
    documents,
    availability,
    address
}) => {
    const { firstname, lastname } = fullname;

    if (!firstname || !email || !password || !phone) {
        throw new Error("Firstname, email, password, and phone are required!");
    }

    const guard = await Guard.create({
        fullname: {
            firstname,
            lastname
        },
        email,
        password,
        phone,
        status: status || "inactive",
        experience,
        documents,
        availability,
        address
    });

    return guard;
};
