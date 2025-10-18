import express from "express";
import cors from "cors";
import multer from "multer";
import {v4 as uuidv4} from "uuid";
import path from "path";
import fs, { existsSync } from "fs";
import { exec } from "child_process";


const app = express();


//multer middleware
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname+"-"+uuidv4()+path.extname(file.originalname));
  }
});

//multer configuration
const upload = multer({ storage: storage });


app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5173"],
  credentials: true,
}));

//middleware to handle CORS issues
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
})

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));


app.get("/", (req, res) => {
  res.send("Hello, World!");
} );

app.post("/upload", upload.single("video"), (req, res) => {
  // if (!req.file) {
  //   return res.status(400).send("No file uploaded.");
  // }
  // res.status(200).json({ filename: req.file.filename, path: req.file.path });
  // res.send("File uploaded successfully.");
  // console.log("File uploaded:", req.file);

  const lessonId = uuidv4()
  const videoPath = req.file.path
  const outputPath = `uploads/courses/${lessonId}`
  const hlsPath = `${outputPath}/index.m3u8`  //utf-8 encoded playlist file, plain text file for storing url paths ie indexing of chunks or video segments
  console.log("hlsPath:", hlsPath);

  if(!fs.existsSync(outputPath)){
    fs.mkdirSync(outputPath, { recursive: true });
  }

  //ffmpeg command . optimise this for better streaming
  const ffmpegCommand=`ffmpeg -i ${videoPath} -codec:v libx264 -codec:a aac -hls_time 10 -hls_playlist_type vod -hls_segment_filename ${outputPath}/segment_%03d.ts -start_number 0 ${hlsPath}`;


  //not to be used here, since slow process, use worker threads or message queues in production
  exec(ffmpegCommand, (error, stdout, stderr) => {
    if(error){
      console.log(`exec error: ${error}`);
    }
    console.log(`stdout: ${stdout}`);
    console.log(`stderr: ${stderr}`);

    const vdoUrl = `http://localhost:8000/${hlsPath}`;

    res.json({ 
      message: "Vdo converted to HLS Format",
      vdoUrl: vdoUrl,
      lessonId: lessonId 
    });
  });
  console.log("Success");
});

app.listen(8000, () => {
    console.log("Server is running on http://localhost:8000");
} );