export const GUIDES = [
 {
  slug:"cuanto-cuesta-limpieza-por-horas-lima",
  title:"¿Cuánto cuesta la limpieza por horas en Lima?",
  description:"Entiende la tarifa, las tareas que priorizar y cómo solicitar una cotización de limpieza por horas en Lima.",
  category:"Precio y alcance",
  intro:"Si estás comparando opciones de limpieza por horas, revisa qué labores comprende la visita, quién aporta los productos y si el traslado está incluido. Así comparas presupuestos por el mismo alcance.",
  sections:[
   {title:"Nuestra referencia: S/90 por 4 horas",body:"Hogar en Calma utiliza S/90 por cuatro horas como referencia para limpieza de mantenimiento. No es una tarifa plana ni un precio de mercado: revisamos ubicación, necesidades, insumos y personal antes de confirmar."},
   {title:"Qué tareas puedes priorizar",body:"Elige los ambientes que más utilizas: baño y cocina, superficies accesibles, pisos y orden básico. La cantidad de ambientes que pueden atenderse depende del tamaño, su estado inicial y el tiempo acordado."},
   {title:"Qué confirmar antes de comparar precios",body:"Pregunta por productos y equipos, desplazamiento, duración, tareas extraordinarias y condiciones para cambiar de fecha. Una limpieza profunda no necesariamente cuesta lo mismo que una visita de mantenimiento."},
   {title:"Datos para obtener una cotización",body:"Indica distrito y sector, fecha, tipo de vivienda, cantidad de dormitorios y baños, si cuentas con implementos y qué tareas son prioritarias. No necesitas enviar tu dirección exacta para la primera consulta."}
  ],
  service:"limpieza-mantenimiento"
 },
 {
  slug:"que-incluye-limpieza-de-4-horas",
  title:"¿Qué incluye una limpieza de casa de 4 horas?",
  description:"Prepara prioridades para una visita de mantenimiento: cocina, baños, habitaciones, superficies y pisos según tiempo disponible.",
  category:"Preparación",
  intro:"Cuatro horas pueden ser útiles para el mantenimiento de un hogar, si acordamos prioridades desde el principio. No todos los domicilios requieren lo mismo: la cantidad de habitaciones, los baños y el estado inicial cambian el alcance.",
  sections:[
   {title:"Empieza por las áreas que más utilizas",body:"Por ejemplo, prioriza baño, cocina y pisos de sala antes de tareas extra. Indica qué ambientes no necesitan atención y si tienes un horario límite de entrada o salida."},
   {title:"Comprueba los productos y equipos disponibles",body:"Antes de la visita, confirma si dispones de paños, escoba, trapeador, productos adecuados a cada superficie y aspiradora si la necesitas. Si faltan insumos, puedes pedir que se consideren en la cotización."},
   {title:"Distingue mantenimiento de tareas profundas",body:"Retirar grasa acumulada, limpiar interiores de electrodomésticos o tratar manchas difíciles puede requerir más tiempo. Consulta por separado esas tareas; no las damos por incluidas automáticamente."},
   {title:"Facilita un ingreso claro y seguro",body:"Si vives en un condominio, comunica las reglas de ingreso; guarda objetos de valor y avisa si hay mascotas o superficies delicadas. Al finalizar, revisa las prioridades acordadas para coordinar una siguiente visita."}
  ],
  service:"limpieza-mantenimiento"
 },
 {
  slug:"limpieza-mantenimiento-o-profunda",
  title:"Limpieza de mantenimiento o profunda: ¿cuál necesitas?",
  description:"Compara limpieza de mantenimiento y profunda y aprende qué información usar para cotizar según el estado de tu hogar.",
  category:"Elegir servicio",
  intro:"La diferencia principal es el estado del hogar y la intensidad del trabajo. La limpieza de mantenimiento ayuda a sostener una rutina; la profunda se planifica para áreas que requieren atención adicional.",
  sections:[
   {title:"Cuándo elegir mantenimiento",body:"Si limpias con frecuencia y buscas mantener pisos, cocina, baños y superficies accesibles en buenas condiciones, comienza con mantenimiento. Nuestra referencia es S/90 por cuatro horas, con alcance y tarifa final por confirmar."},
   {title:"Cuándo consultar limpieza profunda",body:"Si hay acumulación de polvo o grasa, rincones descuidados o tareas de mayor esfuerzo, describe esas áreas para que podamos evaluar tiempo y tarifa. Las tareas especializadas no se incluyen sin evaluación previa."},
   {title:"Cuándo conviene una rutina",body:"Si el desorden y la limpieza se acumulan semana a semana, puedes consultar una primera visita y una posible frecuencia semanal o quincenal. La continuidad dependerá de disponibilidad y coordinación."},
   {title:"Cómo elegir sin pagar por tareas innecesarias",body:"Cuenta cuáles son las áreas prioritarias y qué necesitas resolver ahora. Si una visita de mantenimiento puede ajustarse a tu necesidad, no tiene sentido empezar por una limpieza profunda solo por su nombre."}
  ],
  service:"limpieza-profunda"
 }
] as const;
export type Guide = typeof GUIDES[number];
