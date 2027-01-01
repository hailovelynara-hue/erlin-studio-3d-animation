import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Composition, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {createFilm} from './film.js';
import ep01 from './data/Ep01.json';

const episodes = [ep01];
const number = (data) => String(data.ep).padStart(2, '0');
const compositionId = (data) => 'Rumah-' + number(data);

function Episode() {
  const {id, width, height} = useVideoConfig();
  const data = episodes.find((item) => compositionId(item) === id);
  const frame = useCurrentFrame();
  const canvas = useRef(null);
  const film = useRef(null);

  useLayoutEffect(() => {
    const instance = createFilm(canvas.current, data);
    film.current = instance;
    return () => {
      film.current = null;
      instance.dispose();
    };
  }, [data]);

  // Gunakan waktu absolut yang sama saat memutar, menggeser linimasa, dan merender.
  useLayoutEffect(() => {
    film.current.draw(frame);
  }, [frame, data]);

  return (
    <AbsoluteFill style={{backgroundColor: '#131128'}}>
      <canvas key={id} ref={canvas} width={width} height={height} style={{display: 'block'}} />
      <Audio key={'audio-' + id} src={staticFile('rumah/Ep' + number(data) + '.mp3')} />
    </AbsoluteFill>
  );
}

function Rumah() {
  return (
    <>
      {episodes.map((data) => (
        <Composition
          key={data.ep}
          id={compositionId(data)}
          component={Episode}
          durationInFrames={data.frames}
          width={720}
          height={1280}
          fps={30}
        />
      ))}
    </>
  );
}

registerRoot(Rumah);
