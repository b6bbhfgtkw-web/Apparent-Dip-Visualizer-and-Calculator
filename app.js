// Apparent Dip Calculator and Orientation Plot (Browser Version)

function deg2rad(d) {
  return (d * Math.PI) / 180.0;
}

function rad2deg(r) {
  return (r * 180.0) / Math.PI;
}

// Compute apparent dip from strike, true dip, and apparent dip azimuth
// All angles in degrees; azimuths: 0° = North, 90° = East, clockwise
function computeApparentDipFromAzimuth(strike, dip, appAz) {
  // Normalize azimuths to [0, 360)
  strike = ((strike % 360) + 360) % 360;
  appAz = ((appAz % 360) + 360) % 360;

  // Angle between strike and apparent dip direction (0–180)
  let beta = Math.abs(appAz - strike) % 180;

  return computeApparentDipFromBeta(dip, beta);
}

// Compute apparent dip directly from true dip and angle beta (0–180)
function computeApparentDipFromBeta(dip, beta) {
  const dipRad = deg2rad(dip);
  const betaRad = deg2rad(beta);
  const tanTrue = Math.tan(dipRad);
  const tanApp = tanTrue * Math.sin(betaRad);
  const appRad = Math.atan(tanApp);
  return Math.abs(rad2deg(appRad));
}

// Convert geological azimuth (0° = North, clockwise) to unit XY vector in canvas coordinates
// NOTE: Canvas has y-positive downward, so we flip the sign on y to keep
// azimuths behaving correctly (0° = up/North, 90° = right/East, clockwise).
function azimuthToXY(az) {
  const theta = deg2rad(90 - az); // math angle: 0° = +X, CCW
  const x = Math.cos(theta);
  const y = -Math.sin(theta);    // flip for canvas coordinate system
  return { x, y };
}

// Convert quadrant strike (N/S, angle, E/W) to azimuth (degrees)
function quadrantStrikeToAzimuth(ns, angle, ew) {
  angle = Math.max(0, Math.min(90, angle));
  if (ns === "N" && ew === "E") {
    return angle;
  } else if (ns === "S" && ew === "E") {
    return 180 - angle;
  } else if (ns === "S" && ew === "W") {
    return 180 + angle;
  } else if (ns === "N" && ew === "W") {
    return 360 - angle;
  }
  return angle; // fallback
}

// Convert azimuth to dip-direction quadrant (NE, SE, SW, NW)
function azimuthToDipDirQuadrant(az) {
  az = ((az % 360) + 360) % 360;
  if (az >= 0 && az < 90) return "NE";
  if (az >= 90 && az < 180) return "SE";
  if (az >= 180 && az < 270) return "SW";
  return "NW";
}

// Given strike azimuth and chosen quadrant, pick the perpendicular dip direction
// that lies in that quadrant (if possible).
function choosePerpendicularDipDir(strikeAz, chosenQuad) {
  const perp1 = ((strikeAz + 90) % 360 + 360) % 360;   // strike + 90
  const perp2 = ((strikeAz - 90) % 360 + 360) % 360;   // strike - 90 (same as +270)

  const quad1 = azimuthToDipDirQuadrant(perp1);
  const quad2 = azimuthToDipDirQuadrant(perp2);

  if (quad1 === chosenQuad && quad2 !== chosenQuad) return perp1;
  if (quad2 === chosenQuad && quad1 !== chosenQuad) return perp2;

  // If both or neither match (edge cases), default to strike+90
  return perp1;
}

// Get dip-direction azimuth depending on orientation mode
function getDipDirectionAzimuth(strike) {
  const oriModeRadio = document.querySelector('input[name="ori_mode"]:checked');
  const oriMode = oriModeRadio ? oriModeRadio.value : "azimuth";

  if (oriMode === "quadrant") {
    const dipDirSelect = document.getElementById("dip_dir_select");
    const chosenQuad = dipDirSelect.value; // NE/SE/SW/NW
    return choosePerpendicularDipDir(strike, chosenQuad);
  }

  // In azimuth mode, use classic RHR dip direction (strike + 90°)
  return (strike + 90) % 360;
}

function drawOrientation(strike, dip, appDip, appAz) {
  const canvas = document.getElementById("plot");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 25;

  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.translate(cx, cy);

  // Outer circle
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 2 * Math.PI);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Strike line (through center)
  const s = azimuthToXY(strike);
  ctx.beginPath();
  ctx.moveTo(-s.x * r, -s.y * r);
  ctx.lineTo(s.x * r, s.y * r);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.stroke();

  // Dip direction (always perpendicular to strike; side chosen by quadrant/RHR)
  const dipDirAz = getDipDirectionAzimuth(strike);
  const dvec = azimuthToXY(dipDirAz);
  const dLen = r * 0.7;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(dvec.x * dLen, dvec.y * dLen);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Draw arrowhead for dip direction
  function drawArrowhead(x, y, azimuth, size) {
    const baseAngle = deg2rad(90 - azimuth); // math angle, but y flipped already in coords
    const angle1 = baseAngle + (3 * Math.PI) / 4;
    const angle2 = baseAngle - (3 * Math.PI) / 4;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size * Math.cos(angle1), y - size * Math.sin(angle1));
    ctx.lineTo(x + size * Math.cos(angle2), y - size * Math.sin(angle2));
    ctx.closePath();
    ctx.fillStyle = "#000";
    ctx.fill();
  }

  drawArrowhead(dvec.x * dLen, dvec.y * dLen, dipDirAz, 10);

  // Apparent dip direction line (red dashed)
  const avec = azimuthToXY(appAz);
  ctx.beginPath();
  ctx.moveTo(-avec.x * r, -avec.y * r);
  ctx.lineTo(avec.x * r, avec.y * r);
  ctx.strokeStyle = "#c00";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Cardinal directions (remember y is flipped in coords)
  ctx.font = "14px sans-serif";
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", 0, -r - 14);
  ctx.fillText("S", 0, r + 14);
  ctx.fillText("E", r + 16, 0);
  ctx.fillText("W", -r - 16, 0);

  ctx.restore();
}

// Synchronize a number input and a range slider
function syncNumberAndSlider(numEl, sliderEl, min, max) {
  const clamp = (v) => Math.min(max, Math.max(min, v));

  numEl.addEventListener("input", () => {
    let v = parseFloat(numEl.value);
    if (!Number.isNaN(v)) {
      v = clamp(v);
      sliderEl.value = v;
    }
  });

  sliderEl.addEventListener("input", () => {
    numEl.value = sliderEl.value;
  });
}

// Setup event handlers

document.addEventListener("DOMContentLoaded", () => {
  const appDipSpan = document.getElementById("app_dip_value");
  const dipDirLabel = document.getElementById("dip_dir_label");
  const dipDirSelect = document.getElementById("dip_dir_select");

  // Orientation mode toggle
  const oriModeRadios = document.querySelectorAll('input[name="ori_mode"]');
  const oriAzDiv = document.getElementById("ori-azimuth");
  const oriQuadDiv = document.getElementById("ori-quadrant");

  oriModeRadios.forEach((r) => {
    r.addEventListener("change", () => {
      if (r.checked) {
        if (r.value === "azimuth") {
          oriAzDiv.classList.add("active");
          oriQuadDiv.classList.remove("active");
        } else {
          oriQuadDiv.classList.add("active");
          oriAzDiv.classList.remove("active");
          updateDipDirectionLabel();
        }
      }
    });
  });

  // Apparent-dip input mode toggle
  const appModeRadios = document.querySelectorAll('input[name="app_mode"]');
  const appAzDiv = document.getElementById("app-azimuth");
  const appAngleDiv = document.getElementById("app-angle");

  appModeRadios.forEach((r) => {
    r.addEventListener("change", () => {
      if (r.checked) {
        if (r.value === "azimuth") {
          appAzDiv.classList.add("active");
          appAngleDiv.classList.remove("active");
        } else {
          appAngleDiv.classList.add("active");
          appAzDiv.classList.remove("active");
        }
      }
    });
  });

  // Sync sliders and numeric inputs
  const strikeNum = document.getElementById("strike");
  const strikeSlider = document.getElementById("strike_slider");
  syncNumberAndSlider(strikeNum, strikeSlider, 0, 360);

  const dipNum = document.getElementById("dip");
  const dipSlider = document.getElementById("dip_slider");
  syncNumberAndSlider(dipNum, dipSlider, 0, 90);

  const strikeQuadAngleNum = document.getElementById("strike_quad_angle");
  const strikeQuadSlider = document.getElementById("strike_quad_slider");
  syncNumberAndSlider(strikeQuadAngleNum, strikeQuadSlider, 0, 90);

  const dipQuadNum = document.getElementById("dip_quad");
  const dipQuadSlider = document.getElementById("dip_quad_slider");
  syncNumberAndSlider(dipQuadNum, dipQuadSlider, 0, 90);

  const appAzNum = document.getElementById("app_az");
  const appAzSlider = document.getElementById("app_az_slider");
  syncNumberAndSlider(appAzNum, appAzSlider, 0, 360);

  const betaNum = document.getElementById("beta");
  const betaSlider = document.getElementById("beta_slider");
  syncNumberAndSlider(betaNum, betaSlider, 0, 90);

  // Update dip-direction label to show which perpendicular is used
  function updateDipDirectionLabelForStrike(strikeAz) {
    const chosenQuad = dipDirSelect.value;
    const dipDirAz = choosePerpendicularDipDir(strikeAz, chosenQuad);
    const actualQuad = azimuthToDipDirQuadrant(dipDirAz);
    dipDirLabel.textContent = `${actualQuad} (dip dir ≈ ${dipDirAz.toFixed(0)}°)`;
  }

  function updateDipDirectionLabel() {
    // If we have a strike in quadrant mode, reflect the actual dip dir used
    const ns = document.getElementById("strike_ns").value;
    const ew = document.getElementById("strike_ew").value;
    const angVal = parseFloat(document.getElementById("strike_quad_angle").value);
    if (Number.isNaN(angVal)) {
      dipDirLabel.textContent = "–";
      return;
    }
    const strikeAz = quadrantStrikeToAzimuth(ns, angVal, ew);
    updateDipDirectionLabelForStrike(strikeAz);
  }

  // When strike quadrant changes, recompute the actual dip direction
  document.getElementById("strike_ns").addEventListener("change", updateDipDirectionLabel);
  document.getElementById("strike_ew").addEventListener("change", updateDipDirectionLabel);
  document.getElementById("strike_quad_angle").addEventListener("input", updateDipDirectionLabel);

  // When dip-direction quadrant dropdown changes, recompute the perpendicular choice
  dipDirSelect.addEventListener("change", updateDipDirectionLabel);

  // Compute button
  document.getElementById("compute").addEventListener("click", () => {
    // Determine orientation mode
    const oriMode = document.querySelector('input[name="ori_mode"]:checked').value;

    let strikeAz;
    let dip;

    if (oriMode === "azimuth") {
      const sVal = parseFloat(strikeNum.value);
      const dVal = parseFloat(dipNum.value);
      if (Number.isNaN(sVal) || Number.isNaN(dVal)) {
        alert("Please enter numeric strike and dip values.");
        return;
      }
      strikeAz = sVal;
      dip = dVal;
    } else {
      const ns = document.getElementById("strike_ns").value;
      const ew = document.getElementById("strike_ew").value;
      const angVal = parseFloat(strikeQuadAngleNum.value);
      const dVal = parseFloat(dipQuadNum.value);
      if (Number.isNaN(angVal) || Number.isNaN(dVal)) {
        alert("Please enter numeric quadrant strike angle and dip.");
        return;
      }
      strikeAz = quadrantStrikeToAzimuth(ns, angVal, ew);
      dip = dVal;
      updateDipDirectionLabelForStrike(strikeAz);
    }

    // Determine apparent-dip input mode
    const appMode = document.querySelector('input[name="app_mode"]:checked').value;
    let appDip;
    let appAz;

    if (appMode === "azimuth") {
      const aVal = parseFloat(appAzNum.value);
      if (Number.isNaN(aVal)) {
        alert("Please enter numeric apparent-dip azimuth.");
        return;
      }
      appAz = aVal;
      appDip = computeApparentDipFromAzimuth(strikeAz, dip, appAz);
    } else {
      const betaVal = parseFloat(betaNum.value);
      if (Number.isNaN(betaVal)) {
        alert("Please enter numeric β (angle between strike and apparent-dip direction).");
        return;
      }
      appDip = computeApparentDipFromBeta(dip, betaVal);
      // For plotting, assume apparent dip direction is beta clockwise from strike
      appAz = (strikeAz + betaVal) % 360;
    }

    appDipSpan.textContent = appDip.toFixed(2) + "°";
    drawOrientation(strikeAz, dip, appDip, appAz);
  });

  // Reset button
  document.getElementById("reset").addEventListener("click", () => {
    // Clear numeric inputs
    strikeNum.value = "";
    dipNum.value = "";
    strikeSlider.value = 0;
    dipSlider.value = 0;

    document.getElementById("strike_ns").value = "N";
    document.getElementById("strike_ew").value = "E";
    document.getElementById("strike_quad_angle").value = "";
    document.getElementById("strike_quad_slider").value = 0;
    document.getElementById("dip_quad").value = "";
    document.getElementById("dip_quad_slider").value = 0;

    dipDirSelect.value = "NE";
    dipDirLabel.textContent = "–";

    appAzNum.value = "";
    appAzSlider.value = 0;
    betaNum.value = "";
    betaSlider.value = 0;

    appDipSpan.textContent = "–";

    // Reset modes
    document.querySelector('input[name="ori_mode"][value="azimuth"]').checked = true;
    document.querySelector('input[name="app_mode"][value="azimuth"]').checked = true;
    oriAzDiv.classList.add("active");
    oriQuadDiv.classList.remove("active");
    appAzDiv.classList.add("active");
    appAngleDiv.classList.remove("active");

    drawDefault();
  });

  // Default example
  function drawDefault() {
    const strike = 45; // 045/30, app az 120
    const dip = 30;
    const appAz = 120;
    const appDip = computeApparentDipFromAzimuth(strike, dip, appAz);
    appDipSpan.textContent = appDip.toFixed(2) + "°";
    drawOrientation(strike, dip, appDip, appAz);
  }

  // Initialize dip-direction label (using default dropdown) and default plot
  dipDirSelect.value = "NE";
  dipDirLabel.textContent = "–";
  drawDefault();
});
