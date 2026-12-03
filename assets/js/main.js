(function () {
  var base = window.SITIO_BASE || "";

  // Versión más reciente, leída de version.txt (el mismo archivo que consulta el programa)
  var etiquetas = document.querySelectorAll("[data-version]");
  if (etiquetas.length) {
    fetch(base + "/version.txt", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (txt) {
        var m = txt.match(/v\d+/i);
        if (!m) return;
        etiquetas.forEach(function (el) { el.textContent = "Versión " + m[0] + " disponible"; });
      })
      .catch(function () {});
  }

  // Historial de versiones, leído de Novedades.txt
  var cont = document.getElementById("novedades");
  if (!cont) return;

  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function tipoDe(texto) {
    var t = texto.toLowerCase();
    if (/^nueva\s+funci[oó]n/.test(t)) return ["nueva", "Nueva función"];
    if (/^optimizaci[oó]n/.test(t)) return ["mejora", "Mejora"];
    if (/^correcci[oó]n/.test(t)) return ["correccion", "Corrección"];
    return ["", ""];
  }

  fetch(base + "/Novedades.txt", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(); return r.text(); })
    .then(function (txt) {
      var versiones = [];
      var actual = null;
      txt.split(/\r?\n/).forEach(function (linea) {
        if (!linea.trim()) return;
        if (/^\S/.test(linea)) {
          var m = linea.match(/^(.*?)\s*\((v\d+)\)\s*(.*)$/i);
          actual = {
            fecha: m ? m[1] : linea.trim(),
            version: m ? m[2] : "",
            extra: m ? m[3].replace(/[()]/g, "").trim() : "",
            cambios: []
          };
          versiones.push(actual);
        } else if (actual) {
          var texto = linea.trim().replace(/^-\s*/, "");
          var tipo = tipoDe(texto);
          if (tipo[0]) {
            texto = texto.replace(/^(nueva\s+funci[oó]n|optimizaci[oó]n|correcci[oó]n)\s*:?\s*/i, "");
            texto = texto.charAt(0).toUpperCase() + texto.slice(1);
          }
          actual.cambios.push({ tipo: tipo, texto: texto });
        }
      });

      if (!versiones.length) throw new Error();

      cont.innerHTML = versiones.map(function (v, i) {
        return '<article class="version' + (i === 0 ? " version--actual" : "") + '">' +
          '<header class="version__cabeza">' +
            (v.version ? '<span class="version__num">' + esc(v.version) + "</span>" : "") +
            '<span class="version__fecha">' + esc(v.fecha) + "</span>" +
            (v.extra ? '<span class="chip">' + esc(v.extra) + "</span>" : "") +
            (i === 0 ? '<span class="chip chip--azul">Más reciente</span>' : "") +
          "</header>" +
          '<ul class="version__lista">' +
          v.cambios.map(function (c) {
            return "<li>" + (c.tipo[0] ? '<span class="tag tag--' + c.tipo[0] + '">' + c.tipo[1] + "</span>" : "") +
              "<span>" + esc(c.texto) + "</span></li>";
          }).join("") +
          "</ul></article>";
      }).join("");
    })
    .catch(function () {
      cont.innerHTML = '<p class="texto-suave">No se pudo cargar el historial en este momento.</p>';
    });
})();
