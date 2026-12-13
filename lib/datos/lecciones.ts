export type Pregunta = {
  id: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
};

export type Seccion = {
  titulo: string;
  parrafos: string[];
};

export type Fuente = {
  nombre: string;
  url: string;
};

export type Leccion = {
  id: string;
  orden: number;
  titulo: string;
  resumen: string;
  minutos: number;
  ideaClave: string;
  secciones: Seccion[];
  ejemplo: { titulo: string; texto: string };
  preguntas: Pregunta[];
  fuentes: Fuente[];
};

const SBS_EDUCACION: Fuente = {
  nombre: "SBS · Educación financiera",
  url: "https://www.sbs.gob.pe/educacion-financiera",
};

const SBS_GUIA: Fuente = {
  nombre: "SBS · Guía «Domina tus finanzas»",
  url: "https://www.sbs.gob.pe/portals/3/educacion-financiera-pdf/GUIA_DOMINA_TUS_FINANZAS.pdf",
};

const BCRP_ESTADISTICAS: Fuente = {
  nombre: "BCRP · Estadísticas (BCRPData)",
  url: "https://estadisticas.bcrp.gob.pe/estadisticas/series/",
};

export const lecciones: Leccion[] = [
  {
    id: "presupuesto",
    orden: 1,
    titulo: "Presupuesto personal",
    resumen: "Anota lo que entra y lo que sale para decidir antes de gastar.",
    minutos: 6,
    ideaClave:
      "Un presupuesto no te prohíbe gastar: te muestra cuánto puedes gastar sin quedarte corto a fin de mes.",
    secciones: [
      {
        titulo: "Qué es",
        parrafos: [
          "Un presupuesto es un plan de cuánto dinero recibirás en un periodo (ingresos) y en qué lo vas a usar (gastos). Lo más común es hacerlo por mes, porque así llegan el sueldo, la propina o el pago de una beca.",
          "Su valor no está en la tabla, sino en la comparación: si al cerrar el mes gastaste más de lo que planeaste, sabes exactamente en qué rubro ajustar.",
        ],
      },
      {
        titulo: "Cómo armarlo en cuatro pasos",
        parrafos: [
          "Primero, suma todos tus ingresos del mes. Segundo, lista tus gastos fijos, los que se repiten cada mes con un monto parecido: pasajes, menú, plan del celular. Tercero, estima tus gastos variables, los que cambian: salidas, ropa, antojos.",
          "Cuarto, resta: ingresos menos gastos. Si el resultado es positivo, decide desde ya cuánto vas a ahorrar. Si es negativo, recorta primero en los gastos variables.",
        ],
      },
      {
        titulo: "Los gastos hormiga",
        parrafos: [
          "Son gastos pequeños y frecuentes que casi no se notan: una gaseosa diaria, el delivery de los viernes, una suscripción que ya no usas. Uno solo no pesa, pero sumados en un mes pueden equivaler a un gasto grande.",
          "Registrar todo durante dos semanas es la forma más rápida de descubrirlos.",
        ],
      },
    ],
    ejemplo: {
      titulo: "Una regla práctica para empezar",
      texto:
        "Muchas guías de finanzas personales proponen repartir el ingreso en 50 % necesidades, 30 % gustos y 20 % ahorro. Con S/ 1 200 al mes serían S/ 600, S/ 360 y S/ 240. No es una ley: es un punto de partida que ajustas a tu realidad.",
    },
    preguntas: [
      {
        id: "presupuesto-1",
        enunciado: "¿Cuál es la principal utilidad de un presupuesto personal?",
        opciones: [
          "Planificar y comparar lo que ganas con lo que gastas",
          "Conseguir un préstamo con menos requisitos",
          "Evitar tener que registrar los gastos",
        ],
        correcta: 0,
        explicacion:
          "El presupuesto planifica ingresos y gastos, y luego te permite comparar lo planeado con lo real.",
      },
      {
        id: "presupuesto-2",
        enunciado: "¿Cuál de estos es un gasto fijo?",
        opciones: ["Una salida al cine", "El plan mensual del celular", "Un regalo de cumpleaños"],
        correcta: 1,
        explicacion:
          "El plan del celular se repite cada mes con un monto parecido; los otros cambian según el mes.",
      },
      {
        id: "presupuesto-3",
        enunciado: "Un «gasto hormiga» es…",
        opciones: [
          "Un gasto grande que se hace una vez al año",
          "Un gasto pequeño y frecuente que pasa desapercibido",
          "Un pago de deuda con intereses altos",
        ],
        correcta: 1,
        explicacion:
          "Son pequeños, se repiten y, sumados, pueden pesar tanto como un gasto grande.",
      },
      {
        id: "presupuesto-4",
        enunciado: "Si tu presupuesto sale negativo, ¿por dónde conviene recortar primero?",
        opciones: ["Los gastos variables", "Los gastos de salud", "El pago de servicios básicos"],
        correcta: 0,
        explicacion:
          "Los gastos variables suelen ser los más fáciles de reducir sin afectar lo esencial.",
      },
    ],
    fuentes: [SBS_GUIA, SBS_EDUCACION],
  },
  {
    id: "ahorro",
    orden: 2,
    titulo: "Ahorro y fondo de emergencia",
    resumen: "Ahorrar primero y no al final del mes, y tener un colchón para imprevistos.",
    minutos: 6,
    ideaClave:
      "Ahorra apenas recibes tu ingreso, no con lo que sobra: casi nunca sobra.",
    secciones: [
      {
        titulo: "Decisión y constancia",
        parrafos: [
          "Ahorrar es separar hoy una parte del ingreso para usarla después. La SBS lo resume en dos requisitos: la decisión de empezar (cuánto, dónde y cómo) y la constancia para cumplir la meta.",
          "El truco más efectivo es «págate primero»: apenas cobras, mueve el monto de ahorro a otra cuenta. Así el gasto se ajusta a lo que queda, y no al revés.",
        ],
      },
      {
        titulo: "El fondo de emergencia",
        parrafos: [
          "Es un ahorro reservado solo para imprevistos: una enfermedad, una reparación, quedarte sin trabajo. Una referencia común es juntar entre tres y seis meses de tus gastos básicos, poco a poco.",
          "Tenerlo evita que un imprevisto se convierta en una deuda cara.",
        ],
      },
      {
        titulo: "Dónde guardar tu ahorro",
        parrafos: [
          "En una entidad supervisada por la SBS tu dinero está más seguro que en casa y, en una cuenta de ahorro o depósito a plazo, gana intereses. Antes de abrir una cuenta, compara la TREA: la Tasa de Rendimiento Efectivo Anual, que muestra cuánto ganas realmente después de comisiones.",
          "Los depósitos en entidades del sistema financiero supervisadas están protegidos por el Fondo de Seguro de Depósitos (FSD), hasta un monto máximo que se actualiza periódicamente.",
        ],
      },
    ],
    ejemplo: {
      titulo: "Poco a poco también suma",
      texto:
        "Si ahorras S/ 50 cada semana, en un año juntas S/ 2 600 sin contar intereses. Si tus gastos básicos son S/ 900 al mes, eso ya cubre casi tres meses de emergencia.",
    },
    preguntas: [
      {
        id: "ahorro-1",
        enunciado: "¿Qué significa «págate primero»?",
        opciones: [
          "Separar el ahorro apenas recibes tu ingreso",
          "Pagar primero tus deudas más pequeñas",
          "Ahorrar solo lo que sobre al final del mes",
        ],
        correcta: 0,
        explicacion:
          "Separar el ahorro al inicio hace que el gasto se adapte a lo que queda.",
      },
      {
        id: "ahorro-2",
        enunciado: "Un fondo de emergencia sirve para…",
        opciones: ["Comprar en ofertas", "Cubrir imprevistos sin endeudarte", "Invertir en la bolsa"],
        correcta: 1,
        explicacion: "Está reservado para imprevistos, para no tener que pedir un préstamo caro.",
      },
      {
        id: "ahorro-3",
        enunciado: "Para comparar cuentas de ahorro, ¿qué indicador conviene mirar?",
        opciones: ["La TCEA", "La TREA", "El número de agencias"],
        correcta: 1,
        explicacion:
          "La TREA muestra el rendimiento real del ahorro; la TCEA es el costo de un crédito.",
      },
    ],
    fuentes: [SBS_GUIA, SBS_EDUCACION],
  },
  {
    id: "credito",
    orden: 3,
    titulo: "Crédito responsable",
    resumen: "Cómo saber cuánto te cuesta de verdad un préstamo antes de firmarlo.",
    minutos: 7,
    ideaClave:
      "Compara créditos por su TCEA, no por la cuota: una cuota baja puede esconder un préstamo caro.",
    secciones: [
      {
        titulo: "Un crédito es dinero que devuelves con costo",
        parrafos: [
          "Al pedir un préstamo recibes dinero hoy y te comprometes a devolverlo en cuotas, con intereses y otros cargos. Bien usado, ayuda a estudiar, emprender o resolver una emergencia; mal usado, se vuelve una carga.",
        ],
      },
      {
        titulo: "La TCEA",
        parrafos: [
          "La Tasa de Costo Efectivo Anual reúne en un solo porcentaje la tasa de interés, las comisiones y los gastos del crédito. Por eso es el número correcto para comparar ofertas de distintas entidades.",
          "Antes de firmar, la entidad debe entregarte la hoja resumen y el cronograma de pagos. Léelos: ahí están la TCEA, el número de cuotas y el monto total que terminarás pagando.",
        ],
      },
      {
        titulo: "Evita el sobreendeudamiento",
        parrafos: [
          "Estás sobreendeudado cuando las cuotas de tus deudas se comen una parte tan grande de tu ingreso que ya no cubres tus gastos básicos. Antes de un nuevo crédito, suma todas tus cuotas y compáralas con tu ingreso mensual.",
          "Pagar a tiempo cuida tu historial en la central de riesgos, que las entidades revisan antes de prestarte.",
        ],
      },
    ],
    ejemplo: {
      titulo: "Misma cuota, distinto costo",
      texto:
        "Dos ofertas de S/ 3 000 pueden tener cuotas parecidas si una tiene más meses de plazo. La de más meses suele terminar costando más en total. Multiplica la cuota por el número de cuotas y compara con lo que recibes.",
    },
    preguntas: [
      {
        id: "credito-1",
        enunciado: "¿Qué incluye la TCEA?",
        opciones: [
          "Solo la tasa de interés",
          "Intereses, comisiones y gastos del crédito",
          "El rendimiento de tus ahorros",
        ],
        correcta: 1,
        explicacion: "La TCEA suma todos los costos del crédito en un solo porcentaje anual.",
      },
      {
        id: "credito-2",
        enunciado: "¿Qué documento debes revisar antes de firmar un crédito?",
        opciones: ["La hoja resumen y el cronograma", "Solo el folleto publicitario", "Tu estado de cuenta de ahorro"],
        correcta: 0,
        explicacion: "La hoja resumen y el cronograma muestran la TCEA, las cuotas y el total a pagar.",
      },
      {
        id: "credito-3",
        enunciado: "Para comparar dos préstamos, lo mejor es fijarse en…",
        opciones: ["La cuota más baja", "La TCEA más baja", "El banco más conocido"],
        correcta: 1,
        explicacion: "Una cuota baja puede venir con más meses y costar más; la TCEA permite comparar.",
      },
    ],
    fuentes: [SBS_EDUCACION, SBS_GUIA],
  },
  {
    id: "tarjeta",
    orden: 4,
    titulo: "Tarjeta de crédito sin sustos",
    resumen: "Pago mínimo, pago total y por qué el mínimo sale caro.",
    minutos: 5,
    ideaClave:
      "La tarjeta es un préstamo: si pagas el total del mes, no pagas intereses por tus compras.",
    secciones: [
      {
        titulo: "Fecha de corte y fecha de pago",
        parrafos: [
          "La fecha de corte cierra el periodo: todo lo que compraste hasta ese día aparece en tu estado de cuenta. La fecha de pago es el último día para pagar sin moras.",
        ],
      },
      {
        titulo: "Pago mínimo vs. pago total",
        parrafos: [
          "El pago mínimo evita que caigas en mora, pero el saldo que no pagaste sigue generando intereses, que suelen ser altos. Pagar solo el mínimo mes a mes hace que una compra pequeña termine costando mucho más.",
          "Si pagas el total del mes, en la mayoría de tarjetas no pagas intereses por esas compras. Revisa siempre las condiciones de tu tarjeta.",
        ],
      },
      {
        titulo: "Cuida tus datos",
        parrafos: [
          "Nunca compartas la clave, el código de seguridad ni los códigos que te llegan por mensaje. Ninguna entidad seria te los pedirá por teléfono o por redes.",
        ],
      },
    ],
    ejemplo: {
      titulo: "El mínimo engaña",
      texto:
        "Si compras un celular de S/ 1 500 con la tarjeta y cada mes pagas solo el mínimo, la deuda baja muy lento y los intereses se acumulan. Si puedes, págalo en cuotas sin intereses o junta el dinero antes.",
    },
    preguntas: [
      {
        id: "tarjeta-1",
        enunciado: "¿Qué pasa si solo pagas el mínimo de tu tarjeta?",
        opciones: [
          "La deuda desaparece al mes siguiente",
          "El saldo restante sigue generando intereses",
          "La entidad te devuelve los intereses",
        ],
        correcta: 1,
        explicacion: "El mínimo evita la mora, pero el saldo pendiente sigue acumulando intereses.",
      },
      {
        id: "tarjeta-2",
        enunciado: "La fecha de pago es…",
        opciones: [
          "El día en que se cierra el estado de cuenta",
          "El último día para pagar sin moras",
          "El día en que te dieron la tarjeta",
        ],
        correcta: 1,
        explicacion: "La fecha de corte cierra el periodo; la de pago es el límite para pagar.",
      },
      {
        id: "tarjeta-3",
        enunciado: "Te llaman pidiendo el código que te llegó por SMS para «validar tu tarjeta». ¿Qué haces?",
        opciones: ["Lo comparto, es el banco", "No lo comparto y cuelgo", "Lo comparto solo si me dicen mi nombre"],
        correcta: 1,
        explicacion: "Los códigos y claves no se comparten con nadie: es una modalidad de fraude común.",
      },
    ],
    fuentes: [SBS_EDUCACION],
  },
  {
    id: "inflacion",
    orden: 5,
    titulo: "Inflación: por qué tu dinero rinde menos",
    resumen: "Qué mide la inflación y cómo afecta a lo que ahorras.",
    minutos: 6,
    ideaClave:
      "Si tu ahorro gana menos que la inflación, con el tiempo compra menos cosas.",
    secciones: [
      {
        titulo: "Qué es la inflación",
        parrafos: [
          "Es el aumento general y sostenido de los precios. En el Perú se mide con el Índice de Precios al Consumidor (IPC), que sigue el precio de una canasta de bienes y servicios que compran los hogares.",
          "Cuando la inflación anual es de 3 %, lo que costaba S/ 100 hace un año hoy cuesta alrededor de S/ 103.",
        ],
      },
      {
        titulo: "El papel del BCRP",
        parrafos: [
          "El Banco Central de Reserva del Perú tiene como objetivo mantener la estabilidad de precios. Su meta es una inflación anual de 2 %, con un rango de tolerancia entre 1 % y 3 %.",
          "Para lograrlo usa la tasa de referencia: cuando la sube, el crédito se encarece y el consumo se modera; cuando la baja, ocurre lo contrario.",
        ],
      },
      {
        titulo: "Qué significa para tu ahorro",
        parrafos: [
          "Guardar billetes en casa durante años hace que pierdan poder de compra. Por eso conviene comparar la TREA de una cuenta con la inflación: si la TREA es mayor, tu ahorro crece en términos reales.",
        ],
      },
    ],
    ejemplo: {
      titulo: "Con datos de hoy",
      texto:
        "En la portada de Ahorro+ verás la inflación de los últimos doce meses según el BCRP y cuánto poder de compra pierden S/ 100 guardados en casa.",
    },
    preguntas: [
      {
        id: "inflacion-1",
        enunciado: "La inflación es…",
        opciones: [
          "La baja general de los precios",
          "El aumento general y sostenido de los precios",
          "El interés que paga un banco",
        ],
        correcta: 1,
        explicacion: "Es el aumento generalizado y sostenido de los precios.",
      },
      {
        id: "inflacion-2",
        enunciado: "¿Cuál es el rango meta de inflación del BCRP?",
        opciones: ["Entre 1 % y 3 % anual", "Entre 5 % y 8 % anual", "Exactamente 0 %"],
        correcta: 0,
        explicacion: "La meta es 2 % anual, con tolerancia entre 1 % y 3 %.",
      },
      {
        id: "inflacion-3",
        enunciado: "Si la inflación es mayor que la TREA de tu cuenta, tu ahorro…",
        opciones: ["Gana poder de compra", "Pierde poder de compra", "No cambia"],
        correcta: 1,
        explicacion: "Los precios suben más rápido que lo que gana tu ahorro.",
      },
    ],
    fuentes: [BCRP_ESTADISTICAS, { nombre: "Banco Central de Reserva del Perú", url: "https://www.bcrp.gob.pe" }],
  },
  {
    id: "informalidad",
    orden: 6,
    titulo: "Cuidado con la informalidad",
    resumen: "Cómo reconocer ofertas de ahorro o préstamo que no son lo que parecen.",
    minutos: 5,
    ideaClave:
      "Si prometen ganancias altas, rápidas y seguras a la vez, desconfía.",
    secciones: [
      {
        titulo: "Las señales de alerta",
        parrafos: [
          "Rentabilidades muy por encima del mercado, presión para decidir rápido, pagos por traer a otras personas y la falta de contratos claros son señales típicas de esquemas fraudulentos como las pirámides.",
          "En los préstamos informales, el riesgo es otro: cobros abusivos, intereses que no se explican y amenazas para cobrar.",
        ],
      },
      {
        titulo: "Verifica antes de confiar",
        parrafos: [
          "La SBS publica la relación de entidades autorizadas para captar depósitos y dar créditos, y alerta sobre entidades informales identificadas. Revisa esa lista antes de entregar tu dinero o tus datos.",
        ],
      },
    ],
    ejemplo: {
      titulo: "Demasiado bueno",
      texto:
        "Un grupo de mensajería promete duplicar tu dinero en un mes si invitas a tres amigos. La ganancia sale del dinero de los nuevos participantes: cuando dejan de entrar, el esquema se cae y la mayoría pierde.",
    },
    preguntas: [
      {
        id: "informalidad-1",
        enunciado: "¿Cuál es una señal de alerta de un posible fraude?",
        opciones: [
          "Contrato claro y entidad supervisada",
          "Ganancia alta, rápida y «segura» por invitar a otros",
          "Tasa publicada en la web de la entidad",
        ],
        correcta: 1,
        explicacion: "Prometer mucho, rápido y sin riesgo, y pagar por reclutar, es típico de una pirámide.",
      },
      {
        id: "informalidad-2",
        enunciado: "¿Dónde verificas si una entidad está autorizada?",
        opciones: ["En sus redes sociales", "En la relación de entidades de la SBS", "Preguntando en un grupo de chat"],
        correcta: 1,
        explicacion: "La SBS publica qué entidades están autorizadas y cuáles son informales.",
      },
    ],
    fuentes: [SBS_EDUCACION],
  },
];

export function obtenerLeccion(id: string) {
  return lecciones.find((l) => l.id === id);
}

export const totalLecciones = lecciones.length;
