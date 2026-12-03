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


  // Formato de dinero en pesos
  function dinero(n) {
    return "$" + Number(n).toLocaleString("es-MX", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
  document.querySelectorAll("[data-dinero]").forEach(function (el) {
    el.textContent = dinero(el.getAttribute("data-dinero"));
  });

  // Calculadora de licencias
  var calc = document.getElementById("calculadora");
  if (calc) {
    var promo = parseInt(calc.getAttribute("data-promo"), 10) || 0;
    var campo = calc.querySelector("#calc-equipos");
    var salida = function (k) { return calc.querySelector('[data-calc="' + k + '"]'); };

    var actualizar = function () {
      var plan = calc.querySelector('input[name="plan"]:checked');
      var n = Math.max(1, Math.min(99, parseInt(campo.value, 10) || 1));
      var dias = parseInt(plan.getAttribute("data-dias"), 10);
      var precio = parseFloat(plan.getAttribute("data-precio"));
      var subtotal = precio * dias * n;
      var regalo = promo && n >= promo ? precio * dias : 0;
      var total = subtotal - regalo;
      salida("subtotal").textContent = dinero(subtotal);
      salida("descuento").textContent = regalo ? "−" + dinero(regalo) : "—";
      calc.querySelector(".calc__descuento").classList.toggle("activo", !!regalo);
      salida("total").textContent = dinero(total);
      salida("dia").textContent =
        n + (n === 1 ? " equipo" : " equipos") + " · " +
        (dias === 1 ? "1 día" : dias + " días") + " · equivale a " + dinero(total / dias) + " al día" +
        (!regalo && promo && n === promo - 1 ? ". Agrega 1 equipo más y te sale gratis." : "");
      var wa = salida("whatsapp");
      if (wa) {
        var texto = "Hola, me interesa la licencia " + plan.value.toLowerCase() + " de Administrador de Negocios para " +
          n + (n === 1 ? " equipo" : " equipos") + ". Según la calculadora de la página, el total es de " + dinero(total) + " MXN.";
        wa.href = wa.getAttribute("data-base") + "?text=" + encodeURIComponent(texto);
      }
    };

    calc.addEventListener("change", actualizar);
    campo.addEventListener("input", actualizar);
    campo.addEventListener("blur", function () {
      campo.value = Math.max(1, Math.min(99, parseInt(campo.value, 10) || 1));
      actualizar();
    });
    calc.querySelectorAll("[data-paso]").forEach(function (b) {
      b.addEventListener("click", function () {
        var n = (parseInt(campo.value, 10) || 1) + parseInt(b.getAttribute("data-paso"), 10);
        campo.value = Math.max(1, Math.min(99, n));
        actualizar();
      });
    });
    actualizar();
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
