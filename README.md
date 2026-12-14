# CozuMellow Tours · Panel de control

App para llevar el control de los tours de CozuMellow (Cozumel).

- **Fernando** entra con Google y ve su agenda, la ficha de cada tour (cliente, paradas, pago, notas), el cronómetro del día y el registro con totales.
- **Cada cliente** abre su liga privada (`?t=clave`) sin cuenta y solo ve el punto de encuentro, el itinerario y, el día del tour, en qué parada van.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app (panel y vista del cliente) |
| `firebase.js` | Acceso con Google y base de datos (Firestore) |
| `config.js` | Configuración del proyecto de Firebase y el ID de Fernando |
| `firestore.rules` | Reglas de seguridad para pegar en Firebase → Firestore → Reglas |

Se publica con GitHub Pages desde la rama `main`.
