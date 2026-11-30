import { Carousel } from "../../../packages/mtone/src";

const scenes = [
  { label: "山间湖泊", sky: "#718596", mountain: "#465f73", lake: "#294553" },
  { label: "清晨湖畔", sky: "#97a3ab", mountain: "#657e91", lake: "#324d54" },
  { label: "日落山谷", sky: "#aa9392", mountain: "#756e83", lake: "#4f4c61" },
  { label: "深蓝远山", sky: "#5d738d", mountain: "#3a506a", lake: "#263e51" },
];

export default function Demo() {
  return (
    <Carousel aria-label="基础轮播" arrows indicatorTone="inverse">
      {scenes.map(({ label, sky, mountain, lake }) => (
        <svg
          key={label}
          role="img"
          aria-label={label}
          viewBox="0 0 640 280"
          preserveAspectRatio="xMidYMid slice"
          style={{
            display: "block",
            width: "100%",
            aspectRatio: "16 / 9",
            minHeight: 140,
          }}
        >
          <path fill={sky} d="M0 0h640v280H0z" />
          <path
            fill="#dbe2e5"
            opacity=".3"
            d="M0 56 Q103 34 224 55 T440 53 T640 52 V74 Q523 66 405 79 T195 75 T0 81 Z"
          />
          <path
            fill={mountain}
            d="M0 154 86 118 153 145 287 40 366 102 420 71 523 140 640 95V190H0Z"
          />
          <path
            fill="#dbe2e5"
            opacity=".63"
            d="m248 71 39-31 41 32-28-8-12 13-13-13zm145 20 27-20 29 19-21-5-12 10-9-8z"
          />
          <path
            fill={lake}
            d="M0 118Q105 153 186 180L253 190H0ZM640 116q-116 46-213 65l-37 9h250Z"
          />
          <path fill={lake} d="M0 190h640v90H0z" />
          <path
            fill={sky}
            opacity=".32"
            d="M0 197h640v3H0zm122 10h473v2H122zm-87 13h474v2H35zm167 15h400v2H202zm-125 23h346v2H77z"
          />
        </svg>
      ))}
    </Carousel>
  );
}
