---
title: "Criptografía post-cuántica: qué se sabe, qué hacer y 10 dependencias a revisar"
date: "2026-12-05"
lang: "es"
summary: "Qué dicen las fuentes primarias sobre la alerta de diciembre de 2026, la diferencia entre cifrado y autenticación, un plan de migración en cinco pasos y las diez dependencias comunes que usan RSA o curvas elípticas."
tags: ["seguridad", "criptografia", "post-cuantica", "tls", "referencia"]
category: "referencia"
---

Esta semana circularon mensajes del tipo «la IA rompió RSA y las curvas elípticas». Antes de actuar conviene separar lo que dicen las fuentes de lo que se repite en redes. Esta nota resume lo que pude verificar, un plan razonable y una lista de dependencias para revisar. Las fechas y versiones son las de diciembre de 2026: confirmalas en el changelog de cada proyecto antes de decidir.

## Qué se sabe

Cloudflare publicó dos notas que conviene leer completas:

- [Post-quantum cryptography is still safe](https://blog.cloudflare.com/pq-is-still-safe/) (1 de diciembre). Cuenta que el 30 de noviembre Anthropic publicó cuatro artículos de matemática sobre criptografía basada en retículos, con su formalización en Lean. Describen algoritmos cuánticos teóricos para los problemas Module-LWE y Module-SIS, que sostienen a ML-KEM y ML-DSA. Según Cloudflare, el resultado no afecta a los sistemas desplegados: requeriría una computadora cuántica con miles de millones de qubits lógicos, y el costo estimado para los parámetros reales es muchísimo mayor que el de los mejores ataques clásicos conocidos.
- [Project Quantum Leap](https://blog.cloudflare.com/project-quantum-leap/) (3 de diciembre). Cloudflare adelanta de 2029 a 2027 su migración completa. Cita una declaración conjunta de la NSA, la CISA y la Oficina del Director Nacional de Ciberseguridad de EE. UU.: los nuevos descubrimientos «impactan la seguridad de algunas criptografías actualmente en uso», pero la evaluación actual es que «no presentan una amenaza inmediata y generalizada».

Lo que **no** respaldan esas fuentes:

- Que RSA o las curvas elípticas hayan sido rotas hoy.
- Que la IA ya pueda descifrar tráfico real.
- Que el nuevo resultado sobre retículos sea una amenaza práctica.

Hay mensajes que dicen que hubo una reunión informativa con detalles que todavía no se pueden dar. Eso no se puede verificar: tomalo como una razón para no postergar, no como un dato.

Hay un punto que sí es firme y no depende de la noticia: las computadoras cuánticas suficientemente grandes romperían RSA y curvas elípticas (algoritmo de Shor), y los estándares post-cuánticos existen desde 2024: ML-KEM (FIPS 203), ML-DSA (FIPS 204) y SLH-DSA (FIPS 205).

## Cifrado y autenticación no urgen igual

- **Cifrado (intercambio de claves).** Alguien puede grabar hoy el tráfico y descifrarlo dentro de diez años («cosechar ahora, descifrar después»). Si el dato tiene que seguir siendo secreto por años, esto es lo primero. La solución ya está desplegada: intercambio híbrido X25519 + ML-KEM. Según Cloudflare, el 73 % de las conexiones humanas a su red ya lo usa.
- **Autenticación (certificados y firmas).** Romperla en el futuro no expone conversaciones pasadas, solo permite suplantar a partir de ese momento. Por eso va después, pero hay que terminarla antes de que alguien pueda romperla, y reemplazar certificados en toda Internet lleva años. Las firmas post-cuánticas son más grandes, así que la web está rediseñando sus certificados (Merkle Tree Certificates; Cloudflare apunta a emitirlos desde 2027).

## Qué hacer: cinco pasos

1. **Inventariá.** Anotá dónde usás RSA, ECDSA, ECDH, X25519 o Ed25519: TLS, SSH, JWT, firmas de código, VPN, backups cifrados, claves guardadas. Sin lista no se puede priorizar.
2. **Priorizá por vida útil del secreto.** Datos que deben seguir privados más de 5–10 años, empezando por lo que viaja por redes que no controlás, primero. Los tokens de sesión de 15 minutos, al final.
3. **Actualizá lo que ya trae soporte.** OpenSSL, OpenSSH, el runtime del lenguaje y el navegador. Es el paso que más rinde y no requiere diseño.
4. **Activá el intercambio híbrido en el borde.** Si servís detrás de un CDN o proxy, revisá que el tramo visitante→borde y borde→origen lo usen. Probá antes con equipos intermedios viejos: el ClientHello con ML-KEM ocupa más de 1.200 bytes y algunos firewalls y balanceadores antiguos lo rechazan.
5. **Diseñá para poder cambiar de algoritmo.** Que el algoritmo sea configuración y no esté escrito en el código, que los formatos admitan versionado y que rotar una clave sea un procedimiento probado.

Lo que no hay que hacer:

- Implementar ML-KEM o ML-DSA por cuenta propia: usá bibliotecas mantenidas.
- Esperar a que existan JWT post-cuánticos para migrar el resto.
- Sacar las curvas clásicas: los esquemas híbridos combinan ambas justamente para no depender de una sola.
- Cambiar AES-256 o SHA-384/512: la criptografía simétrica y los hashes se ven mucho menos afectados (Grover reduce la seguridad a la mitad de los bits).

## Diez dependencias comunes para revisar

1. **OpenSSL**
   - Hoy usa: RSA, ECDSA, ECDH, X25519 en TLS y certificados.
   - Estado: La serie 3.5 incorpora ML-KEM, ML-DSA y SLH-DSA, y ofrece el intercambio híbrido.
   - Qué hacer: Actualizar a una versión con soporte; es la base de casi todo lo demás.

2. **OpenSSH**
   - Hoy usa: Claves RSA/ECDSA/Ed25519, intercambio ECDH.
   - Estado: Desde la 10.0 el intercambio por defecto es híbrido `mlkem768x25519-sha256`; las claves de host y de usuario siguen siendo clásicas.
   - Qué hacer: Actualizar cliente y servidor; las firmas aún no cambian.

3. **Node.js** (`crypto`, `tls`)
   - Hoy usa: Lo que traiga su OpenSSL.
   - Estado: Depende de la versión de OpenSSL incluida en cada release.
   - Qué hacer: Elegir una versión LTS reciente y mirar qué OpenSSL trae.

4. **Go** (`crypto/tls`, `crypto/mlkem`)
   - Hoy usa: ECDHE, ECDSA, RSA.
   - Estado: Desde Go 1.24, TLS usa X25519MLKEM768 por defecto y hay paquete `crypto/mlkem`.
   - Qué hacer: Compilar con Go reciente.

5. **JVM** (JSSE, Bouncy Castle)
   - Hoy usa: RSA, ECDSA, ECDH.
   - Estado: JDK 24 agregó APIs de ML-KEM y ML-DSA; Bouncy Castle ofrece algoritmos post-cuánticos.
   - Qué hacer: Actualizar JDK y la biblioteca; revisar el TLS de la versión elegida.

6. **Python `cryptography`**
   - Hoy usa: RSA, curvas elípticas, Ed25519.
   - Estado: Se apoya en OpenSSL; revisar su changelog para APIs post-cuánticas.
   - Qué hacer: Actualizar y no asumir que la versión del paquete trae el mismo OpenSSL que el sistema.

7. **`jose`, `jsonwebtoken` y similares (JWT/JWS)**
   - Hoy usa: RS256, ES256, EdDSA.
   - Estado: No hay algoritmos post-cuánticos estandarizados para JOSE todavía.
   - Qué hacer: Elegir el algoritmo por configuración; tokens cortos; vigilar los borradores del IETF.

8. **libsodium, `@noble/curves`, NaCl**
   - Hoy usa: X25519, Ed25519.
   - Estado: No traen ML-KEM/ML-DSA en el núcleo; existen paquetes separados (por ejemplo `@noble/post-quantum`, liboqs).
   - Qué hacer: Si necesitás post-cuántico, usá una biblioteca específica y mantenida.

9. **WireGuard y VPN**
   - Hoy usa: Curve25519.
   - Estado: WireGuard no incorpora post-cuántico en el protocolo; hay soluciones externas (clave precompartida, Rosenpass) y VPN que ya lo ofrecen.
   - Qué hacer: Si la VPN protege datos de larga vida, revisar si tu proveedor ya lo soporta.

10. **Certificados y ACME (WebPKI)**
   - Hoy usa: RSA o ECDSA.
   - Estado: Aún no se emiten certificados post-cuánticos para la web pública.
   - Qué hacer: Nada que migrar hoy; automatizar la renovación y seguir el despliegue de MTC.

También dependés de lo que no controlás: **navegadores** (Chrome, Edge, Firefox y Safari ya negocian el intercambio híbrido en versiones recientes), **tu CDN/proxy** y **tu proveedor de correo y nube**. Preguntales qué fecha tienen.

## Cómo está HIOS

- El sitio se sirve detrás de Cloudflare, así que el tramo visitante→Cloudflare ya usa intercambio post-cuántico por defecto, según Cloudflare.
- El inicio de sesión entra por Google o GitHub. El token de Google se valida con `jose` y RS256 (el algoritmo lo define Google). La sesión propia es un identificador opaco en una cookie, no un token firmado, así que no hay firmas propias que migrar.
- Las herramientas de JWT, HMAC y hash del workbench son demostraciones que corren en el navegador; no protegen datos de nadie.

## Fuentes

- [Post-quantum cryptography is still safe](https://blog.cloudflare.com/pq-is-still-safe/), Cloudflare, 1 de diciembre de 2026.
- [Project Quantum Leap](https://blog.cloudflare.com/project-quantum-leap/), Cloudflare, 3 de diciembre de 2026.
- NIST, [FIPS 203, 204 y 205](https://csrc.nist.gov/projects/post-quantum-cryptography) (2024).
