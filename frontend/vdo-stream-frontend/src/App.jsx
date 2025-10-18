import './App.css'
import VideoPlayer from './VideoPlayer'
import { useRef } from 'react'

function App() {

  const playerRef = useRef(null);
  const videoLink =
    "http://localhost:8000/uploads/courses/c302be64-e320-4107-8630-c3d8aa16e87c/index.m3u8";

  const videoJsOptions = {
    autoplay: false,
    controls: true,
    responsive: true,
    fluid: true,
    sources: [
      {
        src: videoLink,
        type: "application/x-mpegURL",
      },
    ],
  };
  const handlePlayerReady = (player) => {
    playerRef.current = player;

    // You can handle player events here, for example:
    player.on("waiting", () => {
      VideoPlayer.log("player is waiting");
    });

    player.on("dispose", () => {
      VideoPlayer.log("player will dispose");
    });
  };
  return (
    <>
    <div>
      <h1>Video Player</h1>
    </div>
     <VideoPlayer 
     options={videoJsOptions}
     onReady={handlePlayerReady}
     />
    </>
  )
}

export default App
