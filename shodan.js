const API_KEY = "T0NjPpMvRE8pbKu6yfvU59VneX8Q90DS";
const QUERY   = 'country:GT'; 
const BASE    = "https://api.shodan.io/shodan/host/search";

const CARNET  = "1990-21-7895";
const NOMBRE  = "Alejandro Calel";
const CURSO   = "Seguridad y auditoría de aistemas";
const SECCION = "B";

async function shodanSearch(query, page = 1) {
  const url = `${BASE}?key=${encodeURIComponent(API_KEY)}&query=${encodeURIComponent(query)}&page=${page}`;
  const resp = await fetch(url);
  const text = await resp.text();
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}: ${text}`);
  }
  return JSON.parse(text);
}

(async () => {
  console.log("=".repeat(72));
  console.log("RESULTADOS DE SHODAN (REST API)");
  console.log(`Query: ${QUERY}`);
  console.log("=".repeat(72));

  const uniqueIPs = new Set();
  const portToIPs = new Map(); 

  let page = 1;
  let totalReportado = null;
  let totalLineasImpresas = 0;

  try {
    while (true) {
      const data = await shodanSearch(QUERY, page);

      if (totalReportado === null && typeof data.total === "number") {
        totalReportado = data.total;
      }

      const matches = Array.isArray(data.matches) ? data.matches : [];
      if (matches.length === 0) break;

      for (const m of matches) {
        const ip = m?.ip_str;
        const port = m?.port;
        const city = m?.location?.city;
        const country = m?.location?.country_name;

        console.log(`- IP: ${ip || "-"} | Puerto: ${port ?? "-"} | Ciudad: ${city || "-"} | País: ${country || "-"}`);

        if (ip) {
          uniqueIPs.add(ip);
          if (typeof port === "number") {
            if (!portToIPs.has(port)) portToIPs.set(port, new Set());
            portToIPs.get(port).add(ip);
          }
        }
        totalLineasImpresas++;
      }

      if (matches.length < 100) break;
      page++;
    }
  } catch (err) {
    console.error("\nError al consultar la API de Shodan:");
    console.error(String(err));
  }

  console.log("\n" + "=".repeat(72));
  console.log("RESUMEN");
  console.log("=".repeat(72));
  if (totalReportado !== null) {
    console.log(`Total reportado por la API (servicios): ${totalReportado}`);
  }
  console.log(`Total de direcciones IP identificadas (únicas): ${uniqueIPs.size}`);
  console.log("Total de IPs por puerto abierto:");
  if (portToIPs.size === 0) {
    console.log("  (sin datos)");
  } else {
    [...portToIPs.entries()]
      .sort((a, b) => b[1].size - a[1].size)
      .forEach(([port, ips]) => {
        console.log(`  - Puerto ${port}: ${ips.size} IP(s)`);
      });
  }

  console.log("\n" + "=".repeat(72));
  console.log("DATOS DEL ESTUDIANTE");
  console.log("=".repeat(72));
  console.log(`Carnet  : ${CARNET}`);
  console.log(`Nombre  : ${NOMBRE}`);
  console.log(`Curso   : ${CURSO}`);
  console.log(`Sección : ${SECCION}`);
})();
