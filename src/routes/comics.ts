import { Router } from "express";
import { AuthRequest, verifyToken } from "../middleware/verifyToken.ts";
import { Tebeo, User } from "../types.ts";
import { connectMongoDB, getDb } from "../mongo.ts";
import { ObjectId } from "mongodb";


const router = Router();

const coleccion = () => getDb().collection<Tebeo>("Comics");
const coleccion2 = () => getDb().collection<User>("UsersComics");

router.get("/public", async (req, res) => {
  try {
    const usuarios = await coleccion2().find().toArray();
    const contadorLeidos: Record<string, number> = {};
    usuarios.forEach(user => {
      user.leidos.forEach((tebeoId: ObjectId) => {
        const idString = tebeoId.toString();
        if (contadorLeidos[idString]) {
          contadorLeidos[idString]++;
        } else {
          contadorLeidos[idString] = 1;
        }
      });
    });

    const comicIdMasLeido = Object.keys(contadorLeidos).reduce((a, b) =>
      contadorLeidos[a] > contadorLeidos[b] ? a : b
    );

    const comic = await coleccion().findOne({
      _id: new ObjectId(comicIdMasLeido),
    });

    if (comic) {
      res.json(comic);
      return;
    } else {
      res.status(404).json({ message: "No se encontró el cómic más leído." });
      return;
    }
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el cómic más leído", error });
  }
});


router.get("/user", verifyToken, (req: AuthRequest, res) => {
    res.json({
        message: "Acceso okey makei",
        user: req.user
    })
});

router.get("/", verifyToken, async (req: AuthRequest, res) => {
    try {
      const page = Number(req.query?.page) || 1;
      const limit = Number(req.query?.limit) || 2;
      const skip = (page - 1) * limit;
      const comics =  await coleccion().find().skip(skip).limit(limit).toArray();
      res.json({
        info: {
          page: page,
          numberOfPeopleInPage: limit,
        },
        result: comics,
      });
    } catch (err) {
      res.status(404).json(err);
    }
  });

router.get("/:id", verifyToken, async (req: AuthRequest, res) => {
    const idDelParametro = req.params.id;
    if (idDelParametro.length == 24) {
      const comicEncontradoOno = await coleccion().findOne({
        _id: new ObjectId(idDelParametro),
      });
      comicEncontradoOno
        ? res.json(comicEncontradoOno)
        : res.status(404).json({ message: "Comic con dicho id no existe" });
    } else {
      res
        .status(404)
        .json({ message: "Id de diferente longitud a 24 caracteres" });
    }
  });

  router.post(`/`, verifyToken, async (req: AuthRequest, res) => {
    try {
      const newTitle = req.body?.title;
      const newAuthor = req.body?.author;
      const newYear = req.body?.year;
      const newPublisher = req.body?.publisher
      const newUserId= req.body?.userId;
      if (
        newTitle &&
        newAuthor &&
        newYear &&
        newUserId &&
        typeof newTitle === "string" &&
        typeof newAuthor === "string" &&
        typeof newYear === "number" &&
        (!newPublisher ? true : typeof newPublisher === "string") &&
        (newUserId.length === 24 && typeof newUserId === "string")
      ) {
        const result = await coleccion().insertOne(req.body);
        const idMongo = result.insertedId;
        const comicCreado = await coleccion().findOne({ _id: idMongo });
        res.status(201).json(comicCreado);
      } else {
        res.status(400).json({ message: "Invalid input body" });
      }
    } catch (err) {
      res.status(400).json(err);
    }
  });

  router.put("/:id", verifyToken, async (req: AuthRequest, res) => {
    try {
      const result = await coleccion().updateOne(
        { _id: new ObjectId(req.params?.id) },
        { $set: req.body }
      );
      res.json(result);
    } catch (err) {
      res.status(404).json(err);
    }
  });

  router.delete("/:id", verifyToken, async (req: AuthRequest, res) => {
    try {
      const result = await coleccion().deleteOne({
        _id: new ObjectId(req.params?.id),
      });
      res.json({ result });
    } catch (err) {
      res.status(404).json(err);
    }
  });



export default router;