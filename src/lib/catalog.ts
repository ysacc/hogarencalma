export const BRAND = "LimpiaGo";
export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61598318040680";
export const PHONE = "51928577224";
export const PHONE_DISPLAY = "+51 928 577 224";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://limpiago.lat").replace(/\/$/, "");

export const SERVICES = [
  {
    slug:"limpieza-mantenimiento",
    title:"Limpieza de mantenimiento", label:"Mantenimiento", duration:"4 horas de referencia",
    price:90, tag:"Para el día a día", icon:"sparkles", short:"Para mantener tu casa o departamento en orden regularmente.",
    intro:"Una visita centrada en los espacios de uso diario. Ideal si tu hogar recibe limpieza periódica y quieres ayuda para mantenerlo en orden.",
    includes:["Sala, comedor y dormitorios según prioridad","Baños y cocina (superficies accesibles)","Barrido, aspirado según disponibilidad y trapeado","Orden básico de las áreas de trabajo"],
    prep:["Indica el tamaño y número de baños.","Prioriza las áreas que más te interesa atender.","Confirma si dispones de productos, utensilios y aspiradora."],
    limits:"No equivale a limpieza profunda de toda la vivienda. La duración es referencial; confirmamos por WhatsApp qué se puede cubrir en el tiempo acordado."
  },
  {
    slug:"limpieza-profunda",
    title:"Limpieza profunda", label:"Profunda", duration:"Según evaluación",
    price:null, tag:"Atención al detalle", icon:"shine", short:"Para espacios que requieren más tiempo y atención.",
    intro:"Si hay grasa acumulada, polvo o áreas que necesitan especial atención, cotizamos el esfuerzo adicional de acuerdo con el estado del domicilio.",
    includes:["Cocina y baños con foco en zonas accesibles","Superficies y rincones acordados","Mobiliario por fuera y pisos","Prioridades específicas según la evaluación"],
    prep:["Describe el estado de cocina y baños.","Comparte fotos del espacio de trabajo si te resulta cómodo.","Confirma si necesitas tareas extras, como interior de refrigeradora."],
    limits:"No incluye trabajos en altura, control de plagas, moho peligroso, residuos de obra ni tratamiento de materiales sin evaluación especializada."
  },
  {
    slug:"limpieza-recurrente",
    title:"Limpieza recurrente", label:"Recurrente", duration:"Semanal o quincenal",
    price:null, tag:"Una rutina sin estrés", icon:"calendar", short:"Coordina una frecuencia que se adapte a tu familia.",
    intro:"Para familias y personas que prefieren una rutina de limpieza en lugar de organizar una cita desde cero cada semana.",
    includes:["Frecuencia semanal o quincenal por coordinar","Lista de áreas y prioridades acordadas","Seguimiento de la visita y ajustes de alcance","Alternativas de horario según disponibilidad"],
    prep:["Indica qué días y franjas te convienen.","Cuéntanos qué tareas deseas mantener en cada visita.","Primero coordinamos una visita y evaluamos la continuidad."],
    limits:"La frecuencia y la asignación de personal dependen de disponibilidad real. No hay cargos automáticos ni permanencia obligatoria."
  },
] as const;

export const ZONES = [
{"slug":"miraflores","name":"Miraflores","short":"Departamentos y alquileres temporales","intro":"Consulta limpieza a domicilio en Miraflores. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Confirma las reglas de acceso del edificio y el horario entre huéspedes si corresponde.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Miraflores?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Confirma las reglas de acceso del edificio y el horario entre huéspedes si corresponde. Indica también la fecha y los insumos disponibles."}]},
{"slug":"san-isidro","name":"San Isidro","short":"Departamentos y residencias","intro":"Consulta limpieza a domicilio en San Isidro. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Indica recepción, estacionamiento y restricciones de ingreso.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en San Isidro?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Indica recepción, estacionamiento y restricciones de ingreso. Indica también la fecha y los insumos disponibles."}]},
{"slug":"santiago-de-surco","name":"Santiago de Surco","short":"Casas y departamentos","intro":"Consulta limpieza a domicilio en Santiago de Surco. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Indica la urbanización y los pisos de la vivienda.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Santiago de Surco?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Indica la urbanización y los pisos de la vivienda. Indica también la fecha y los insumos disponibles."}]},
{"slug":"san-borja","name":"San Borja","short":"Hogares y condominios","intro":"Consulta limpieza a domicilio en San Borja. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Confirma los ambientes prioritarios y las reglas del condominio.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en San Borja?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Confirma los ambientes prioritarios y las reglas del condominio. Indica también la fecha y los insumos disponibles."}]},
{"slug":"barranco","name":"Barranco","short":"Departamentos y alquileres temporales","intro":"Consulta limpieza a domicilio en Barranco. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Indica si necesitas coordinar la limpieza entre estancias.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Barranco?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Indica si necesitas coordinar la limpieza entre estancias. Indica también la fecha y los insumos disponibles."}]},
{"slug":"magdalena-del-mar","name":"Magdalena del Mar","short":"Departamentos y hogares","intro":"Consulta limpieza a domicilio en Magdalena del Mar. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Confirma el acceso al edificio y la disponibilidad de ascensor.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Magdalena del Mar?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Confirma el acceso al edificio y la disponibilidad de ascensor. Indica también la fecha y los insumos disponibles."}]},
{"slug":"jesus-maria","name":"Jesús María","short":"Departamentos y hogares","intro":"Consulta limpieza a domicilio en Jesús María. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Indica dormitorios, baños y horarios permitidos.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Jesús María?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Indica dormitorios, baños y horarios permitidos. Indica también la fecha y los insumos disponibles."}]},
{"slug":"pueblo-libre","name":"Pueblo Libre","short":"Casas y departamentos","intro":"Consulta limpieza a domicilio en Pueblo Libre. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Confirma el tamaño del hogar y los implementos disponibles.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Pueblo Libre?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Confirma el tamaño del hogar y los implementos disponibles. Indica también la fecha y los insumos disponibles."}]},
{"slug":"san-miguel","name":"San Miguel","short":"Departamentos y condominios","intro":"Consulta limpieza a domicilio en San Miguel. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Indica el sector y las condiciones de ingreso.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en San Miguel?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Indica el sector y las condiciones de ingreso. Indica también la fecha y los insumos disponibles."}]},
{"slug":"lince","name":"Lince","short":"Departamentos urbanos","intro":"Consulta limpieza a domicilio en Lince. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Confirma el horario y las prioridades de limpieza.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Lince?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Confirma el horario y las prioridades de limpieza. Indica también la fecha y los insumos disponibles."}]},
{"slug":"surquillo","name":"Surquillo","short":"Casas y departamentos","intro":"Consulta limpieza a domicilio en Surquillo. Coordinamos el alcance, la tarifa y la disponibilidad antes de confirmar la visita.","tip":"Indica el sector y las tareas prioritarias.","faqs":[{"q":"¿Puedo solicitar limpieza por horas en Surquillo?","a":"Sí, recibimos consultas y confirmamos cobertura, horario y tarifa antes de reservar."},{"q":"¿Qué información necesito para cotizar?","a":"Indica el sector y las tareas prioritarias. Indica también la fecha y los insumos disponibles."}]},
  {slug:"ate", name:"Ate", short:"Santa Clara, Vitarte y alrededores", intro:"Si buscas limpieza por horas en Ate, indícanos la urbanización o sector y una referencia del distrito. Esto ayuda a estimar el traslado y confirmar una persona disponible.",tip:"Para zonas como Santa Clara o Huaycán, confirma el sector antes de reservar: las distancias dentro de Ate pueden modificar el traslado y la tarifa.",faqs:[
    {q:"¿Puedo consultar una limpieza en Santa Clara o Huaycán?",a:"Sí, podemos revisar una consulta indicando sector, referencia y horario. El desplazamiento y la agenda pueden afectar cobertura y cotización."},
    {q:"¿Cuánto cuesta la limpieza por horas en Ate?",a:"La referencia de mantenimiento es S/90 por cuatro horas. Primero verificamos el sector de Ate, las tareas y los insumos necesarios para confirmar la tarifa."}
  ]},
  {slug:"santa-anita", name:"Santa Anita", short:"Casas y departamentos", intro:"Consulta una visita de mantenimiento para tu casa o departamento en Santa Anita. Cuéntanos cuántas habitaciones y baños tiene el espacio para priorizar las tareas.",tip:"Si vives en un condominio, confirma las instrucciones de ingreso y los implementos disponibles antes de definir el horario.",faqs:[
    {q:"¿Puedo pedir limpieza de departamento en Santa Anita?",a:"Sí, consulta indicando dormitorios, baños, ascensor o escalera y reglas de ingreso del edificio. Acudimos únicamente tras confirmar el alcance y el acceso."},
    {q:"¿Puedo solicitar apoyo semanal en Santa Anita?",a:"Consulta la fecha y franja que prefieres para una primera visita. Después podemos evaluar una rutina según la disponibilidad de personal y las tareas acordadas."}
  ]},
  {slug:"la-molina", name:"La Molina", short:"Limpieza por horas · previa coordinación", intro:"Puedes consultar limpieza de casas y departamentos en La Molina. Indícanos tu urbanización o sector, qué ambientes quieres priorizar y el horario de ingreso. Coordinamos la visita y la tarifa según disponibilidad.",tip:"Si la vivienda tiene más de un piso, terrazas o ambientes amplios, indícanos cuáles son prioritarios; una visita de cuatro horas puede no alcanzar para limpiar todo el domicilio.",faqs:[
    {q:"¿Cuánto cuesta la limpieza por horas en La Molina?",a:"La referencia de mantenimiento es S/90 por cuatro horas. Para confirmar la tarifa revisamos el sector, la dimensión de los ambientes, el traslado y las tareas a realizar."},
    {q:"¿Se puede consultar limpieza de una casa de varios pisos en La Molina?",a:"Sí. Dinos cuántos pisos hay y cuáles son los ambientes prioritarios. Antes de reservar acordamos si las cuatro horas de referencia son suficientes o si hace falta cotizar más tiempo."}
  ]},
  {slug:"chorrillos", name:"Chorrillos", short:"Cobertura previa confirmación", intro:"También puedes consultar limpieza de mantenimiento en Chorrillos. Antes de reservar, verificamos el traslado y la disponibilidad de personal para la fecha que necesitas.",tip:"Indícanos el sector de Chorrillos y si tienes un horario límite de ingreso. La tarifa final puede ser diferente según el desplazamiento.",faqs:[
    {q:"¿Atienden Chorrillos sin reserva previa?",a:"No garantizamos una visita inmediata. Primero confírmanos el sector, el día y el horario, para que revisemos el desplazamiento y la disponibilidad."},
    {q:"¿La tarifa de cuatro horas aplica en Chorrillos?",a:"S/90 por cuatro horas es nuestra referencia de mantenimiento. Para Chorrillos cotizamos el traslado y las necesidades de la visita antes de confirmar."}
  ]},
] as const;

export const FAQ = [
  {q:"¿Cuánto cuestan cuatro horas de limpieza?",a:"La referencia de limpieza de mantenimiento es S/ 90 por 4 horas. La tarifa final depende del distrito, traslado, tareas, insumos y disponibilidad. Se confirma antes de reservar."},
  {q:"¿La solicitud de la web confirma mi reserva?",a:"No. Al completar el formulario preparamos una consulta en WhatsApp. El equipo coordina el personal, la tarifa y el horario contigo antes de confirmar la visita."},
  {q:"¿Debo tener productos de limpieza?",a:"Confirma qué productos, utensilios y equipos tienes en casa. Si necesitas que se lleven insumos, se revisa el costo y la disponibilidad antes de cotizar."},
  {q:"¿Puedo pedir el servicio semanalmente?",a:"Sí, puedes consultar horarios semanales o quincenales. La frecuencia se acuerda después de confirmar capacidad y conocer las necesidades del hogar."},
  {q:"¿Atienden otros distritos de Lima?",a:"Recibimos consultas de otros distritos. Primero revisamos la zona, traslado y disponibilidad; no garantizamos cobertura ni horario automáticamente."}
];
export type ServiceSlug = typeof SERVICES[number]["slug"];
export type DistrictSlug = typeof ZONES[number]["slug"];

// Propuestas comerciales: no constituyen tarifas confirmadas.
export const HOURLY_PLANS = [{hours:3,name:"Express",price:49},{hours:4,name:"Básico",price:65},{hours:5,name:"Hogar",price:75},{hours:6,name:"Plus",price:85},{hours:7,name:"Completo",price:95},{hours:8,name:"Max",price:109}] as const;
