
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  RoundedBox,
  Float,
  Lightformer,
} from "@react-three/drei";
import * as THREE from "three";
import "./index.css";

const BASE = import.meta.env.BASE_URL;

/* ===== غيّر القيمتين دول بس ===== */
const PASSWORD = "2042024"; // الباسوورد (غيّره للي العميل عايزه)
const HINT = "hint: 😉اول مره اتكلمنا"; // سيبه "" لو مش عايز تلميح
/* ================================ */

// بيحوّل الأرقام العربي (٠١٢٣) لإنجليزي عشان الباسوورد يشتغل من أي كيبورد
const normalizeDigits = (value) =>
  value
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .trim();

// متجهات مؤقتة بنعيد استخدامها بدل ما نعمل واحد جديد كل فريم
const _pos = new THREE.Vector3();
const _scl = new THREE.Vector3();
const _zero = new THREE.Vector3(0, 0, 0);

const STATIONS = [
  {
    number: 1,
    audio: `${BASE}assets/station1.mp3`,
    image: `${BASE}assets/station1.jpg`,
    title: "المحطة الأولى",
  },
  {
    number: 2,
    audio: `${BASE}assets/station2.mp3`,
    image: `${BASE}assets/station2.jpg`,
    title: "المحطة التانية",
  },
  {
    number: 3,
    audio: `${BASE}assets/station3.mp3`,
    image: `${BASE}assets/station3.jpg`,
    title: "المحطة التالتة",
  },
];

const LETTER_LINES = [
  { image: `${BASE}assets/letter1.jpg`, text: " فاكرني بحبه؟  وانا بالله ابيع الدنيا وما فيها عشان تجمعنى لحظه معاه» 😂❤️ وادي سنه جديده انا فيها برضو😂♥️♥️ قدام الناس بقينا انا و انت حبيبي لبعض خلاص 😂♥️♥️♥️ حبيب روحي♥️ كل سنه وانت طيب ينن عيني♥️ كل سنين العمر وانت حلو بره وجوه😂🙈♥️♥️ كل سنه وانت الكتف اللي عمره ما مال♥️🫶 وانت احن عليا من جفن عيني ينور عيني ♥️🫂 كل سنه واحنا صحاب ي صاحب مشوار عمري ♥️♥️🫶", side: "left" },
  { image: `${BASE}assets/letter2.jpg`, text: "لو اختاروني بين العالم  كل مره هختارك أنت كل مرة", side: "left" },
  { image: `${BASE}assets/letter3.jpg`, text: "أنت حكاية قلبي اللي نفسي متخلصش أبدًا", side: "left" },
  { image: `${BASE}assets/letter4.jpg`, text: "بحبك النهارده وهحبك بكرة، وهفضل أختارك طول العمر💍", side: "left" },
  { image: `${BASE}assets/letter5.jpg`, text: "كل مرة ببصلك بحمد ربنا إنك من نصيبي....", side: "left" },
  { image: `${BASE}assets/letter6.jpg`, text: " بحبكك يا ساسووو يعمريي كل سنه وانت صاحبي قبل ما تكون حبيبي وسندي  من قبل ما اطلب وضهري قبل ما اقع❤️ كل سنه وانت مغلبني: متطلعيش، متروحيش، متعمليش😂❤️ بس برضو اتشرط واعمل ما بدالك واطلب لو عنيا تكون مسافة السكة جيالك😉😂❤️❤️❤️ وهو انا يعني عندي كام ساسو 😂❤️❤️❤️🫶 مش هقول انت ف كفه والدنيا ف كفه لان انت بالكفتين يحبيبي وهما بره الميزان😂❤️❤️🙈 حقيقي انا يبختي بيك يعيوني انت❤️❤️🥹 كتف عمره ما بيميل وبيشيلني وف وقت ما كل الناس مش بتشيل❤️🥹 لو سألوني إيه أكتر حاجة نفسي فيها؟ هقولهم: أيام كتير جاية وإنت جمبي فيها. 🥹 معاك عرفت إن البيت مش مكان البيت شخص، وأنا بيتي إنت🫂 ❤️ محدش يعرف انا بحبك قد اي بس مبحبش حد قدك ينور عيني ❤️❤️🥹 لما بشوفه بس بحس الدنيا خفيفه على قلبي وكل حاجة حلوه مفيش حاجة قادره تبسطني قد ضحكته...  ووجودك جنبي ❤️ ", side: "right" },
  { image: `${BASE}assets/letter7.jpg`, text: "كل سنه واحنا صحاب ي صاحب مشوار عمري ♥️♥️🫶", side: "right" },
  { image: `${BASE}assets/letter8.jpg`, text: "20-4-2024🫶♥️💍 محفور فيى قلبي", side: "right" },
  { image: `${BASE}assets/letter9.jpg`, text: "أنت وطني وراحتي والضحكة اللي بحبها...", side: "right" },
  { image: `${BASE}assets/letter10.jpg`,text: "كلهم قوانين مؤقتة إلا أنت دستور ثابت 😂♥️ انت الوحيد اللي بيعرف ما بين السطور وكل حاجه بالكاف والنون♥️♥️♥️😂 الدنيا ف كفه وانت ف كفه ي توام روحي♥️ يخليك ليا يعمري", side: "right" },
];





// كتابة على الراديو بدون ما نحمّل خط من النت (ده كان بيعطّل ظهور الراديو)
function CanvasLabel({ text, position, width, height, color }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = Math.round(1024 * (height / width));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = canvas.height * 0.9;
    const setFont = () => (ctx.font = `700 ${size}px Arial, Helvetica, sans-serif`);
    setFont();
    while (ctx.measureText(text).width > canvas.width * 0.96 && size > 10) {
      size -= 3;
      setFont();
    }
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [text, width, height, color]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} />
    </mesh>
  );
}

function RadioModel({
  stage,
  onStation,
  onOpen,
  activeStation,
  heardStations,
}) {
  const radioRef = useRef();
  const bodyRef = useRef();
  const cameraPosition = useRef(new THREE.Vector3(0, 0, 9.5));
  const cameraLook = useRef(new THREE.Vector3(0, 0, 0));
  const { size } = useThree();

  useFrame(({ camera }, delta) => {
    if (!radioRef.current) return;

    const mobile = size.width <= 700;
    const intro = stage === "intro" || stage === "lock";
    const finale = stage === "finale" || stage === "notebook";

    // مكان الراديو قبل الفتح وبعده
    const targetPosition = intro
      ? mobile
        ? _pos.set(-0.7, -2.15, 0)
        : _pos.set(-3.35, -1.65, 0)
      : finale
        ? _pos.set(-8, -5, 0)
        : _pos.set(0, mobile ? -0.35 : -0.15, 0);

    // حجم الراديو قبل الفتح وبعده
    const targetScale = intro
      ? mobile
        ? 0.42
        : 0.52
      : finale
        ? 0.08
        : mobile
          ? 0.56
          : 1.05;

    radioRef.current.position.lerp(
      targetPosition,
      1 - Math.exp(-delta * 1.45)
    );

    radioRef.current.scale.lerp(
      _scl.set(targetScale, targetScale, targetScale),
      1 - Math.exp(-delta * 1.35)
    );

    const targetCameraZ = intro
      ? 9.5
      : finale
        ? 9.5
        : mobile
          ? 9.5
          : 5.8;

    cameraPosition.current.z = THREE.MathUtils.damp(
      cameraPosition.current.z,
      targetCameraZ,
      0.9,
      delta
    );

    camera.position.copy(cameraPosition.current);

    cameraLook.current.lerp(
      _zero,
      1 - Math.exp(-delta * 1.1)
    );

    camera.lookAt(cameraLook.current);

    // الراديو مستقيم بدون ميل أو دوران
    if (bodyRef.current) {
      bodyRef.current.rotation.set(0, 0, 0);
    }
  });

  const silver = "#c9cbd0";
  const dark = "#20232a";
  const blue = "#547dbb";

  return (
    <group
      ref={radioRef}
      position={
        size.width <= 700
          ? [-0.7, -2.15, 0]
          : [-3.35, -1.65, 0]
      }
      scale={size.width <= 700 ? 0.42 : 0.52}
      onClick={stage === "intro" ? onOpen : undefined}
    >
      <Float
        speed={stage === "intro" ? 0.7 : 0.25}
        rotationIntensity={0}
        floatIntensity={stage === "intro" ? 0.075 : 0.015}
      >
        <group ref={bodyRef}>
          {/* الجسم الرئيسي للكاسيت */}
          <RoundedBox
            args={[3.95, 2.75, 0.88]}
            radius={0.32}
            smoothness={4}
          >
            <meshStandardMaterial
              color={blue}
              metalness={0.3}
              roughness={0.23}
            />
          </RoundedBox>

          {/* الجزء العلوي المنفصل */}
          <RoundedBox
            args={[3.9, 0.78, 0.12]}
            radius={0.24}
            smoothness={4}
            position={[0, 0.96, 0.43]}
          >
            <meshStandardMaterial
              color="#6288c3"
              metalness={0.28}
              roughness={0.23}
            />
          </RoundedBox>

          {/* خط الفصل */}
          <mesh position={[0, 0.53, 0.505]}>
            <boxGeometry args={[3.83, 0.025, 0.018]} />
            <meshStandardMaterial
              color="#294c7c"
              metalness={0.4}
              roughness={0.3}
            />
          </mesh>

          {/* الكتابة */}
          <CanvasLabel
            text="RETRO SOUND"
            position={[0, 1.03, 0.505]}
            width={2.2}
            height={0.34}
            color="#101725"
          />

          <CanvasLabel
            text="OLD SCHOOL RETRO SOUND"
            position={[0, 0.79, 0.505]}
            width={1.6}
            height={0.13}
            color="#18243a"
          />

          {/* حلقة التعليق المعدنية */}
          <mesh
            position={[1.48, 1.43, -0.08]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.17, 0.035, 12, 40]} />
            <meshStandardMaterial
              color="#d5d6da"
              metalness={0.92}
              roughness={0.18}
            />
          </mesh>

          {/* الواجهة الفضية */}
          <RoundedBox
            args={[2.48, 1.8, 0.14]}
            radius={0.22}
            smoothness={4}
            position={[-0.35, -0.22, 0.49]}
          >
            <meshStandardMaterial
              color="#c9cbd0"
              metalness={0.48}
              roughness={0.3}
            />
          </RoundedBox>

          {/* الحافة الداخلية */}
          <RoundedBox
            args={[2.31, 1.64, 0.035]}
            radius={0.19}
            smoothness={4}
            position={[-0.35, -0.22, 0.575]}
          >
            <meshStandardMaterial
              color="#e0e0e2"
              metalness={0.25}
              roughness={0.34}
            />
          </RoundedBox>

          {/* خلفية السماعتين */}
          <RoundedBox
            args={[1.97, 0.85, 0.045]}
            radius={0.28}
            smoothness={4}
            position={[-0.35, -0.2, 0.61]}
          >
            <meshStandardMaterial
              color={dark}
              metalness={0.55}
              roughness={0.27}
            />
          </RoundedBox>

          {/* السماعتان */}
          {[-0.91, 0.21].map((x, index) => (
            <group key={index} position={[x, -0.2, 0.66]}>
              <mesh>
                <cylinderGeometry args={[0.37, 0.37, 0.12, 32]} />
                <meshStandardMaterial
                  color="#12151c"
                  metalness={0.85}
                  roughness={0.2}
                />
              </mesh>

              <mesh position={[0, 0, 0.065]}>
                <ringGeometry args={[0.285, 0.335, 32]} />
                <meshStandardMaterial
                  color="#777b84"
                  metalness={0.9}
                  roughness={0.18}
                />
              </mesh>

              <mesh position={[0, 0, 0.075]}>
                <circleGeometry args={[0.28, 32]} />
                <meshStandardMaterial
                  color="#090c12"
                  metalness={0.65}
                  roughness={0.16}
                />
              </mesh>

              <mesh position={[0, 0, 0.09]}>
                <circleGeometry args={[0.115, 48]} />
                <meshStandardMaterial
                  color="#426da9"
                  metalness={0.85}
                  roughness={0.14}
                  emissive="#14294c"
                  emissiveIntensity={0.2}
                />
              </mesh>

              <mesh
                position={[-0.055, 0.065, 0.105]}
                scale={[1, 0.55, 1]}
              >
                <circleGeometry args={[0.035, 24]} />
                <meshBasicMaterial color="#dceaff" />
              </mesh>
            </group>
          ))}

          {/* فتحة الكاسيت السفلية */}
          <RoundedBox
            args={[1.35, 0.12, 0.055]}
            radius={0.035}
            smoothness={4}
            position={[-0.35, -1.2, 0.46]}
          >
            <meshStandardMaterial
              color="#252a33"
              metalness={0.45}
              roughness={0.3}
            />
          </RoundedBox>

          <mesh position={[-0.35, -1.2, 0.493]}>
            <boxGeometry args={[1.12, 0.025, 0.012]} />
            <meshBasicMaterial color="#69717e" />
          </mesh>

          {/* أزرار تشغيل التسجيلات */}
          {STATIONS.map((station, index) => {
            const selected = activeStation === index;
            const heard = heardStations.includes(index);

            return (
              <group
                key={station.number}
                position={[(index - (STATIONS.length - 1) / 2) * 0.48, 1.39, 0.16]}
                onClick={(event) => {
                  event.stopPropagation();

                  if (stage === "radio") {
                    onStation(index);
                  }
                }}
              >
                <mesh position={[0, 0, 0.12]}>
                  <planeGeometry args={[0.46, 0.5]} />
                  <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                </mesh>

                <RoundedBox
                  args={[0.43, 0.22, 0.19]}
                  radius={0.045}
                  smoothness={4}
                  position={[0, 0, -0.035]}
                >
                  <meshStandardMaterial
                    color="#9299a5"
                    metalness={0.65}
                    roughness={0.23}
                  />
                </RoundedBox>

                <RoundedBox
                  args={[0.36, 0.12, 0.16]}
                  radius={0.035}
                  smoothness={4}
                  position={[0, selected ? 0.035 : 0, 0.035]}
                >
                  <meshStandardMaterial
                    color={
                      selected
                        ? "#a9dfc0"
                        : heard
                          ? "#d6e5f8"
                          : "#e0e1e4"
                    }
                    metalness={0.5}
                    roughness={0.22}
                    emissive={selected ? "#426b57" : "#000000"}
                    emissiveIntensity={selected ? 0.25 : 0}
                  />
                </RoundedBox>
              </group>
            );
          })}

          {/* الزر الجانبي الفضي */}
          <RoundedBox
            args={[0.19, 0.95, 0.2]}
            radius={0.075}
            smoothness={4}
            position={[1.94, -0.12, 0.03]}
          >
            <meshStandardMaterial
              color="#d6d8dc"
              metalness={0.72}
              roughness={0.2}
            />
          </RoundedBox>

          <RoundedBox
            args={[0.08, 0.73, 0.035]}
            radius={0.035}
            smoothness={4}
            position={[1.94, -0.12, 0.14]}
          >
            <meshStandardMaterial
              color="#f2f2f4"
              metalness={0.45}
              roughness={0.2}
            />
          </RoundedBox>

          {/* البراغي */}
          {[
            [-1.82, 1.1],
            [1.82, 1.1],
            [-1.82, -1.08],
            [1.82, -1.08],
          ].map(([x, y], index) => (
            <mesh key={index} position={[x, y, 0.45]}>
              <cylinderGeometry args={[0.025, 0.025, 0.02, 20]} />
              <meshStandardMaterial
                color="#d8dbe0"
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>
          ))}

          {/* الحلقة الجانبية */}
          <mesh
            position={[2.02, 0.48, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.1, 0.025, 10, 32]} />
            <meshStandardMaterial
              color="#d4d6da"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>
      </Float>
    </group>
  );
}





export default function App() {
  const [stage, setStage] = useState("lock");
  const [passInput, setPassInput] = useState("");
  const [lockError, setLockError] = useState("");
  const [lockShake, setLockShake] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
const [visibleLine, setVisibleLine] = useState(-1);
  const [activeStation, setActiveStation] = useState(-1);
  const [heardStations, setHeardStations] = useState([]);
  const [showPicture, setShowPicture] = useState(false);
  const [warning, setWarning] = useState("");
  const [playing, setPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  const audioRef = useRef(null);
  const progressTimer = useRef(null);
  const pictureTimer = useRef(null);

useEffect(() => {
  if (stage !== "intro") return;

  const timers = [
    setTimeout(() => setVisibleLine(0), 2000),
    setTimeout(() => setVisibleLine(1), 3700),
    setTimeout(() => setVisibleLine(2), 5400),
    setTimeout(() => setVisibleLine(3), 7100),
    setTimeout(() => setVisibleLine(4), 8800),
  ];

  return () => timers.forEach(clearTimeout);
}, [stage]);

  useEffect(() => {
    return () => {
      if (progressTimer.current) clearInterval(progressTimer.current);
      if (pictureTimer.current) clearTimeout(pictureTimer.current);

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // أغنية الرسالة الأخيرة: بتشتغل لما الورقة تفتح وتقف لما تقفل الصفحة
  useEffect(() => {
    if (stage !== "notebook") return;

    const song = new Audio(`${BASE}assets/song.mp3`);
    song.loop = true;
    song.volume = 0.85;
    song.play().catch(() => {});

    return () => {
      song.pause();
      song.src = "";
    };
  }, [stage]);

  function submitPassword(event) {
    event.preventDefault();
    if (unlocking) return;

    if (normalizeDigits(passInput) === normalizeDigits(PASSWORD)) {
      setLockError("");
      setUnlocking(true);
      setTimeout(() => setStage("intro"), 650);
    } else {
      setLockError("انت نسيت اول مره اتكلمنا كانت امتي ولا ايه🤨");
      setLockShake(false);
      requestAnimationFrame(() => setLockShake(true));
    }
  }

function openRadio() {
  if (stage !== "intro") return;
  if (visibleLine < 4) return;

  setStage("radio");
}

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    if (progressTimer.current) {
      clearInterval(progressTimer.current);
      progressTimer.current = null;
    }

    if (pictureTimer.current) {
      clearTimeout(pictureTimer.current);
      pictureTimer.current = null;
    }

    setPlaying(false);
    setShowPicture(false);
    setAudioProgress(0);
  }

  function playStation(index) {
    const station = STATIONS[index];
    if (!station) return;

    stopAudio();
    setActiveStation(index);
    setWarning("");
    setShowPicture(true);

    const audio = new Audio(station.audio);
    audio.preload = "auto";
    audioRef.current = audio;

    audio.addEventListener("ended", () => {
      setHeardStations((old) =>
        old.includes(index) ? old : [...old, index]
      );

      setPlaying(false);
      setAudioProgress(100);

      pictureTimer.current = setTimeout(() => {
        setShowPicture(false);
      }, 550);

      if (progressTimer.current) {
        clearInterval(progressTimer.current);
        progressTimer.current = null;
      }

      audioRef.current = null;
    });

    audio.addEventListener("error", () => {
      setWarning(
        `ملف صوت المحطة ${station.number} مش موجود أو مش قادر يشتغل`
      );
      setPlaying(false);
      setShowPicture(false);
    });

    audio
      .play()
      .then(() => {
        if (audioRef.current !== audio) return;
        setPlaying(true);

        progressTimer.current = setInterval(() => {
          if (!audio.duration || !Number.isFinite(audio.duration)) return;

          setAudioProgress(
            (audio.currentTime / audio.duration) * 100
          );
        }, 100);
      })
      .catch(() => {
        setWarning(
          `مش قادر أشغّل تسجيل المحطة ${station.number}. راجع ملف الصوت.`
        );
        setShowPicture(false);
        setPlaying(false);
      });
  }

  function showFinalSurprise() {
    const missing = STATIONS
      .filter((station, index) => !heardStations.includes(index))
      .map((station) => station.number);

    if (missing.length) {
      setWarning(
        `متنصبش إنت لسه مسمعتش ${missing.map((number) => `المحطة ${number}`).join(" و ")}`
      );
      return;
    }

    stopAudio();
    setWarning("");
    setStage("finale");
  }

  return (
    <main className={`experience stage-${stage}`}>
      <div className="paper-grain" />

      <Canvas
        dpr={[1, 1.5]}
        frameloop={stage === "notebook" ? "never" : "always"}
        camera={{ position: [0, 0, 9.5], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={1.15} />

        <directionalLight
          position={[3, 6, 7]}
          intensity={2.2}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <pointLight
          position={[-4, 3, 4]}
          intensity={1.15}
          color="#ffdce5"
        />

        <pointLight
          position={[4, -2, 2]}
          intensity={0.65}
          color="#c4e8ff"
        />

        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.5} position={[0, 5, 4]} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
          <Lightformer form="ring" intensity={1} color="#ffdce5" position={[0, -3, 3]} scale={4} />
        </Environment>

        <RadioModel
          stage={stage}
          onStation={playStation}
          onOpen={openRadio}
          activeStation={activeStation}
          heardStations={heardStations}
        />

        <ContactShadows
          position={[-2.7, -2.05, -0.1]}
          opacity={0.28}
          resolution={256}
          scale={7}
          blur={2.6}
          far={4}
        />
      </Canvas>

      {stage === "lock" && (
        <section className={`lock-screen ${unlocking ? "lock-out" : ""}`} dir="rtl">
          <form
            className={`lock-card ${lockShake ? "lock-shake" : ""}`}
            onSubmit={submitPassword}
          >
            <div className="lock-icon">🔒</div>
            <h1>استنى استنى!</h1>
            <p>الهدية دي سر... اكتب الباسوورد</p>

            <input
              type="password"
              value={passInput}
              onChange={(event) => setPassInput(event.target.value)}
              placeholder="اكتب الباسوورد"
              autoComplete="off"
              autoFocus
            />

            <button type="submit">افتح الهدية</button>

            {HINT && <span className="lock-hint">{HINT}</span>}
            <span className="lock-error">{lockError}</span>
          </form>
        </section>
      )}

      {stage === "intro" && (
<section className="intro-copy" dir="rtl">
  <div className={`intro-line line-one ${visibleLine >= 0 ? "shown" : ""}`}>
    إيه الراديو ده؟
  </div>

<div
  className={`intro-line red-line ${visibleLine >= 1 ? "shown" : ""}`}
  style={{ color: "#d62845" }}
>
  مش عارف
</div>

  <div className={`intro-line ${visibleLine >= 2 ? "shown" : ""}`}>
طب وبعدين
  </div>

<div
  className={`intro-line red-line ${visibleLine >= 3 ? "shown" : ""}`}
  style={{ color: "#d62845" }}
>
  متيجي نشوفه
</div>
<div className={`intro-line ${visibleLine >= 4 ? "shown" : ""}`}>
دوس عليه كده
</div>
</section>
      )}

      {stage === "radio" && (
        <>
          <div className="radio-heading">
            <span className="tiny-label">A LITTLE PIECE OF MEMORY</span>
            <h1>
            دوس ع الزراير عشان تحول بين المحطات<span></span>
            </h1>
     {/*       <p>كل رقم وراه حكاية صغيرة مستنياك تسمعها</p>*/} 
          </div>

          {showPicture && activeStation >= 0 && (
            <div
              className={`old-tv-picture ${
                playing ? "picture-on" : ""
              }`}
            >
              <div className="tv-static" />

              <img
                src={STATIONS[activeStation].image}
                decoding="async"
                alt={`صورة المحطة ${STATIONS[activeStation].number}`}
                onError={(event) => {
                  event.currentTarget.style.opacity = "0";
                }}
              />

              <div className="tv-scanlines" />

              <div className="picture-caption">
                STATION {STATIONS[activeStation].number}
              </div>
            </div>
          )}

          <div className="station-status">
            {playing && activeStation >= 0
              ? `شغّالين على المحطة ${STATIONS[activeStation].number} ♥`
              : ""}
          </div>

          <div className="audio-progress">
            <span style={{ width: `${audioProgress}%` }} />
          </div>

<button className="surprise-button" onClick={showFinalSurprise}>
  {heardStations.length === STATIONS.length
    ? "شاطر دوس هنا بقى"
    : "اسمع كل التسجيلات ودوس هنا"}
  <span>✦</span>
</button>

          <div className="heard-counter">
            سمعت {heardStations.length} من {STATIONS.length} محطات
          </div>
        </>
      )}


{stage === "finale" && (
  <div className="finale-copy" dir="rtl">
    <div className="finale-lines">
      <p className="finale-black">
        وبعدين في الشغلانة دي
      </p>

      <p className="finale-red">
        هو هيفضل يمرمطنا كده؟
      </p>

      <p className="finale-black">
        هدية إيه تاني؟
      </p>

      <p className="finale-red">
        إيه الورقة دي؟
      </p>

      <p className="finale-black">
        دوس عليها كده
      </p>
    </div>

    <div
      className="paper-teaser paper-clickable"
      role="button"
      tabIndex={0}
      aria-label="افتح الورقة"
onClick={() => {
  setStage("notebook");
  window.scrollTo({ top: 0, behavior: "instant" });
}}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setStage("notebook");
window.scrollTo({ top: 0, behavior: "instant" });
        }
      }}
    >
      <div className="teaser-lines">
        <span />
        <span />
        <span />
        <span />
      </div>

      <span className="paper-heart">♥</span>
    </div>
  </div>
)}


      {stage === "notebook" && (
        <section className="notebook-scene">
          <div className="notebook-top">
            <span>JUST FOR YOU</span>
            <h2>شريط حياتنا</h2>
          </div>

          <article className="notebook-paper">
            <div className="notebook-margin" />

            {LETTER_LINES.map((line, index) => (
              <div
                key={`${line.image}-${index}`}
                className={`letter-row ${
                  line.side === "right" ? "image-right" : ""
                } ${index === 5 ? "second-group" : ""}`}
              >
                <div className="letter-photo">
                  <img
                    src={line.image}
                    loading="lazy"
                    decoding="async"
                    alt={`صورة الرسالة ${index + 1}`}
                    onError={(event) => {
                      event.currentTarget.style.visibility = "hidden";
                    }}
                  />
                </div>
                <p>{line.text}</p>
              </div>
            ))}
          </article>

          <p className="notebook-signature">
            made by <a class="my-link" href="https://mohvmed-imvm.github.io/4U-celebration/">4U</a>
          </p>
        </section>
      )}

      {warning && (
        <div className="warning-toast" role="status">
          <span>♡</span>
          {warning}
          <button onClick={() => setWarning("")} aria-label="إغلاق">
            ×
          </button>
        </div>
      )}
    </main>
  );
}
