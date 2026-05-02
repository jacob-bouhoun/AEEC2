import React, { useEffect, useRef } from "react";

const steps = [
  { name: "Pesage", x: 100 },
  { name: "Mélange", x: 250 },
  { name: "Broyage", x: 400 },
  { name: "Conditionnement", x: 550 },
  { name: "Stockage", x: 700 },
];

function detect() {
  return Math.random() > 0.2; // 80% OK
}

export default function ProductionSimulation() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let bidon = {
      x: 50,
      y: 200,
      step: 0,
      status: "OK",
      diverted: false,
    };

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Conveyor
      ctx.fillStyle = "#ccc";
      ctx.fillRect(50, 190, 900, 20);

      // Exit line
      ctx.fillStyle = "red";
      ctx.fillRect(0, 300, canvas.width, 50);
      ctx.fillStyle = "white";
      ctx.fillText("Sortie défaut", 420, 330);

      // Steps
      steps.forEach((step, i) => {
        ctx.fillStyle = "#2d6cdf";
        ctx.fillRect(step.x, 150, 100, 40);

        ctx.fillStyle = "white";
        ctx.fillText(step.name, step.x + 10, 175);

        // Sensor light
        if (i === bidon.step) {
          ctx.beginPath();
          ctx.fillStyle = bidon.status === "OK" ? "green" : "red";
          ctx.arc(step.x + 50, 140, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Move bidon
      if (!bidon.diverted) {
        bidon.x += 2;
      }

      // Check step
      if (bidon.step < steps.length) {
        let stepX = steps[bidon.step].x;

        if (bidon.x >= stepX) {
          if (bidon.status === "OK") {
            let result = detect();
            bidon.status = result ? "OK" : "FAIL";

            if (!result) {
              bidon.diverted = true;
            } else {
              bidon.step++;
            }
          }
        }
      }

      // Divert
      if (bidon.diverted) {
        bidon.y += 2;
      }

      // Draw bidon
      ctx.fillStyle = "black";
      ctx.fillRect(bidon.x, bidon.y, 20, 30);

      // End states
      if (bidon.step === steps.length) {
        ctx.fillStyle = "green";
        ctx.fillText("✔ Stocké avec succès", 380, 50);
      }

      if (bidon.diverted && bidon.y > 300) {
        ctx.fillStyle = "red";
        ctx.fillText("✖ Rejeté", 420, 50);
      }

      requestAnimationFrame(draw);
    }

    draw();
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Simulation Chaîne de Production</h2>
      <canvas ref={canvasRef} width={1000} height={400} />
    </div>
  );
}
