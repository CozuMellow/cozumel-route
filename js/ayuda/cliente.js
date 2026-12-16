function indiceClienteCM(en){
  return en ? {
    home:['Your tour','Welcome shows your meeting details. Check the time and location. Use EN / ES to change language. Only share your link or QR code with your group.'],
    route:['My Tour and map','Open My Tour to check the current stage, stops and estimated times. Tap a listed place for available details. A suggested stop still needs approval from your guide.'],
    chat:['Contact your guide','Use Contact for group messages. Everyone with your link can read the chat. Connect to the internet to receive updates.'],
    save:['Save your tour','On Welcome, choose Save your tour or use Add to Home Screen in your browser. Open the link online first. Saved information may be available offline. Live changes need a connection.','install app'],
    end:['Photos and reviews','After the tour, use the photo link if available. Download your photos before access expires. Your in-app rating is separate from a public TripAdvisor review.','memories'],
    faq:['Link expired or missing updates?','Check your internet connection and reopen the original link. If access has ended, contact your guide using your booking details.']
  } : {
    home:['Tu tour','En Bienvenida revisa el horario y el punto de encuentro. Cambia de idioma con EN / ES. Comparte tu liga o el código QR solo con tu grupo.'],
    route:['Mi Tour y mapa','En Mi Tour consulta el avance, las paradas y los tiempos estimados. Toca un lugar para ver los detalles disponibles. Si solicitas una parada, espera la confirmación del guía.'],
    chat:['Contactar al guía','En Contacto puedes enviar mensajes. Todo el grupo con acceso a la liga puede leer el chat. Necesitas conexión para recibir actualizaciones.'],
    save:['Guardar tu tour','En Bienvenida toca Guarda tu tour en tu celular o usa Agregar a pantalla de inicio en el navegador. Abre la liga con internet primero. Puedes consultar datos guardados sin señal. Los cambios en vivo necesitan conexión.','instalar app'],
    end:['Fotos y reseñas','Al finalizar, abre la carpeta de fotos si está disponible. Descárgalas antes de que venza el acceso. Tu calificación en la app es independiente de una reseña pública en TripAdvisor.','memories'],
    faq:['¿Liga vencida o sin cambios recientes?','Comprueba tu conexión y vuelve a abrir la liga original. Si terminó el acceso, contacta a tu guía por el medio de tu reserva.']
  };
}
