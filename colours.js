// input hex value, convert to lch and then perform operations
const baseChromaSlider = document.getElementById("basechroma");
const baseChromaLabel = document.getElementById("basechromalabel");
const chromaFactorSlider = document.getElementById("chromafactor");
const chromaFactorLabel = document.getElementById("chromafactorlabel");
const chromaExpSlider = document.getElementById("chromaexp");
const chromaExpLabel = document.getElementById("chromaexplabel");
const selectionSelect = document.getElementById("schemeSelect");
const colorInput = document.getElementById("colorChoice");
const configInput = document.getElementById("configInput");

const shades = [
  25, 50, 75, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 1000, 1050,
  1100,
];
const shades_minLum = [
  0.95, 0.85, 0.65, 0.4, 0.172, 0.115, 0.072, 0.048, 0.025, 0.014, 0,
];
const shades_maxLum = [
  1, 0.95, 0.85, 0.65, 0.4, 0.172, 0.115, 0.072, 0.048, 0.025, 0.014,
];

const shades_lum = [
  0.965, 0.935, 0.9, 0.855, 0.775, 0.685, 0.6, 0.475, 0.35, 0.225, 0.125, 0.075,
  0.05, 0.0265, 0.0125, 0.007,
].map((x) => x * 100);

const chromaConfig = {
  neutral: (input, index) => {
    return 90 - 6 * Math.abs(7.5 - index) ** 1.25;
  },
  vibrant: (input, index) => {
    return 120 - 8 * Math.abs(7.5 - index) ** 1.3;
  },
  faded: (input, index) => {
    return 75 - 5 * Math.abs(7.5 - index) ** 1.2;
  },
  slate: (input, index) => {
    return 50 - 4 * Math.abs(7.5 - index) ** 1.1;
  },
  extraslate: (input, index) => {
    return 38 - 3 * Math.abs(7.5 - index) ** 1.1;
  },
  raw: (input, index) => {
    return input;
  },
  bnw: () => {
    return 0;
  },
  custom: (input, index, c) => {
    return c.chroma - c.factor * Math.abs(7.5 - index) ** c.exp;
  },
};

let panels = document.querySelectorAll(".panel");
const newColours = [];

function changeItUp(type) {
  if (type === "input" && !configInput.value) {
    return;
  }
  const configInputString = configInput.value.split("_");
  newColours.splice(0, newColours.length);

  const randNum = () => {
    return Math.floor(Math.random() * 255);
  };

  let inputColor =
    type === "random"
      ? `rgb(${randNum()},${randNum()},${randNum()})`
      : type === "input"
      ? configInputString[0]
      : colorInput.value;

  let inputColorObject = new Color(inputColor);

  if (type === "random") {
    inputColor = inputColorObject.toString({ format: "hex" });
    colorInput.value = inputColor;
  }

  if (type === "input") {
    selectionSelect.value = configInputString[1];
  }

  let generationString = `${inputColor}_${selectionSelect.value}_${baseChromaSlider.value}_${chromaFactorSlider.value}_${chromaExpSlider.value}`;
  configInput.value = generationString;

  // convert these components to standard form list
  for (let i = 0; i < shades.length; i++) {
    let lum = shades_lum[i];
    let newColour = new Color("lch", [
      lum,
      chromaConfig[
        type === "input" ? configInputString[1] : selectionSelect.value
      ](
        inputColorObject.lch.c,
        i,
        type === "input"
          ? {
              chroma: parseFloat(configInputString[2]),
              factor: parseFloat(configInputString[3]),
              exp: parseFloat(configInputString[4]),
            }
          : {
              chroma: baseChromaSlider.value,
              factor: chromaFactorSlider.value,
              exp: chromaExpSlider.value,
            }
      ),
      inputColorObject.lch.h,
    ]);
    let srgbColor = newColour.to("srgb");
    newColours.push(srgbColor);
  }

  // find contrast of all pairs
  const contrastMap = [];
  shades.forEach((shade, i) => {
    let shadeContrast = [];
    shades.forEach((shade2, n) => {
      let contrast = newColours[n].contrast(newColours[i], "WCAG21");
      shadeContrast.push(
        contrast >= 7
          ? ["contrast l3", contrast]
          : contrast >= 4.5
          ? ["contrast l2", contrast]
          : contrast >= 3
          ? ["contrast l1", contrast]
          : ""
      );
    });
    contrastMap.push(shadeContrast);
  });

  // now iterate and set doc data;
  panels.forEach((panel, i) => {
    let heading = panel.getElementsByClassName("heading")[0];
    let hexLabel = panel.getElementsByClassName("hex")[0];
    let hexValue = newColours[i].toString({ format: "hex" });

    function getContrastWrap() {
      const check = panel.querySelector(".contrastWrap");
      if (check) {
        check.innerHTML = "";
        return check;
      }
      const newWrap = document.createElement("div");
      newWrap.classList.add("contrastWrap");
      panel.appendChild(newWrap);
      return newWrap;
    }

    let contrastWrap = getContrastWrap();

    panel.style.backgroundColor = hexValue;

    let labelColor;
    if (i > 7) {
      labelColor = newColours[0].toString({ format: "hex" });
    }
    if (i <= 7) {
      labelColor = newColours[15].toString({
        format: "hex",
      });
    }
    heading.style.color = labelColor;
    hexLabel.style.color = labelColor;
    hexLabel.innerText = hexValue;

    hexLabel.addEventListener("click", (e) => {
      e.currentTarget.innerHTML;
    });

    let ratingDivs = [];
    contrastMap[i].forEach((rating, n) => {
      let ratingdiv = document.createElement("p");
      ratingdiv.innerText = shades[n];
      ratingdiv.classList = rating[0];
      ratingdiv.style.color = newColours[n];
      ratingdiv.setAttribute("contrast", Math.round(rating[1] * 100) / 100);
      contrastWrap.appendChild(ratingdiv);
    });
  });

  if (grad == true) {
    giveGradient(true);
  }
}

let grad = false;
function giveGradient(fromChange) {
  const gradient = document.getElementById("gradient");
  const panels = document.querySelectorAll(".panel");
  if (grad == true && !fromChange) {
    panels.forEach((panel, i) => {
      panel.style.backgroundColor = newColours[i].toString({ format: "hex" });
    });
    gradient.style.display = "none";
    grad = false;
    return;
  }
  if (newColours == false) {
    changeItUp();
  }

  var gradString = "linear-gradient(to right";
  for (let i = 0; i < newColours.length; i++) {
    gradString += ", " + newColours[i].toString({ format: "hex" });
  }
  gradString += ")";

  panels.forEach((panel) => {
    panel.style.backgroundColor = "transparent";
  });

  gradient.style.display = "block";
  gradient.style.backgroundImage = `${gradString}`;
  grad = true;
}
