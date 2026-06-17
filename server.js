require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("Conectado a MongoDB Atlas"))
.catch(error => console.log("Error al conectar:", error));

const MultimediaSchema = new mongoose.Schema({
  titulo: String,
  descripcion: String,
  imagenUrl: String,
  audioUrl: String,
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});

const Multimedia = mongoose.model("Multimedia", MultimediaSchema);

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// CREAR
app.post(
  "/api/multimedia",
  upload.fields([
    { name: "imagen" },
    { name: "audio" }
  ]),
  async (req, res) => {
    try {
      const nuevo = new Multimedia({
        titulo: req.body.titulo,
        descripcion: req.body.descripcion,
        imagenUrl: req.files.imagen[0].filename,
        audioUrl: req.files.audio[0].filename
      });

      await nuevo.save();

      res.json(nuevo);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al guardar", error });
    }
  }
);

// LEER
app.get("/api/multimedia", async (req, res) => {
  try {
    const datos = await Multimedia.find();
    res.json(datos);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener datos", error });
  }
});

// EDITAR
app.put(
  "/api/multimedia/:id",
  upload.fields([
    { name: "imagen" },
    { name: "audio" }
  ]),
  async (req, res) => {
    try {
      const datosActualizados = {
        titulo: req.body.titulo,
        descripcion: req.body.descripcion
      };

      if (req.files.imagen) {
        datosActualizados.imagenUrl = req.files.imagen[0].filename;
      }

      if (req.files.audio) {
        datosActualizados.audioUrl = req.files.audio[0].filename;
      }

      const actualizado = await Multimedia.findByIdAndUpdate(
        req.params.id,
        datosActualizados,
        { new: true }
      );

      res.json(actualizado);
    } catch (error) {
      res.status(500).json({ mensaje: "Error al actualizar", error });
    }
  }
);

// ELIMINAR
app.delete("/api/multimedia/:id", async (req, res) => {
  try {
    await Multimedia.findByIdAndDelete(req.params.id);
    res.json({ mensaje: "Elemento eliminado" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al eliminar", error });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});