import { ObjectId } from "mongodb";
import jwt from "jsonwebtoken";

export type User = {
    _id?: ObjectId;
    email: string;
    password: string;
    leidos: ObjectId[];
}

//mejor añadir al usuario los comics que ha leido 

export type JwtPayload = {
    id: string;
    email: string;
}

type author = "autor"|"guionista";

export type Tebeo = {
    title: string;
    author: author;
    year: number;
    publisher?: string;
    userId: ObjectId;
}