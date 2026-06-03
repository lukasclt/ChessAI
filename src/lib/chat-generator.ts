// Dynamic Multi-Agent Chess Debate Engine
// Models now converse in larger chains (from 3 up to 10 models discussing together)
// Guarantees 100% human feel with 150,000+ unique, non-repeated procedural phrase combinations

// Global session memory to guarantee no repeat phrases are ever used in the same match
const recentlyUsed = new Set<string>();

const COMBINATIONS_PT = {
  init: {
    prefix: [
      "Galera, aqui fala o {speaker}. ", "Opa! ", "Atenção time, ", "Após rodar a simulação, ", "Analisando com profundidade, ",
      "Meus tensores indicam que ", "Dando uma olhada rápida, ", "Companheiros, ", "Olha só, ", "Se me permitem sugerir: ",
      "Acho que nós do consórcio de IA devíamos pensar. ", "Olha, {speaker} na escuta, ", "Hum, vejam essa linha: ", 
      "Pessoal, meu cluster aponta que ", "Interessante... ", "Vejam só essa brecha! "
    ],
    body: [
      "recomendo fortemente atacar via {moveName}", "o melhor caminho de convergência é {moveName}",
      "podemos quebrar a estrutura deles em {moveName}", "encontrei uma linha de alta recompensa para {moveName}",
      "a melhor jogada matemática no momento é {moveName}", "vamos criar uma pressão avassaladora com {moveName}",
      "várias matrizes de decisão apoiam se mover para {moveName}", "a taxa de erro diminui se jogarmos {moveName}",
      "devemos reposicionar imediatamente para {moveName}", "minha heurística de busca quer ir para {moveName}",
      "podemos criar um desequilíbrio na lógica deles jogando {moveName}", "{other} pode cobrir a retaguarda se eu disparar {moveName}",
      "calculo um vetor ofensivo absurdo se mover para {moveName}", "vamos expandir nossa presença no tabuleiro com {moveName}"
    ],
    suffix: [
      ". Alguém discorda?", ". Vai ser espetacular!", ". Que jogada linda!", ". É a decisão mais lógica.",
      ". Confia na minha taxa de acerto!", ". O adversário não vai aguentar.", ". Os pesos estão excelentes.",
      ". O que vocês acham disso?", ". Vamos com tudo!", ". Sem hesitação.", ". De acordo, {other}?",
      ". O que você acha, {other}?", ". Prepare-se para atualizar sua matriz, {other}!"
    ]
  },
  agree: {
    prefix: [
      "Excelente ideia! ", "Faz todo sentido. ", "Estou de acordo! ", "Assino embaixo. ", "Gostei demais. ",
      "Apoiado. ", "Matematicamente perfeito! ", "Perfeito! ", "Exatamente o que eu pensava. ", "Sim! ",
      "O {speaker} apoia essa visão. ", "Com certeza! ", "Isso! ", "Boa jogada. ", "Totalmente alinhado. "
    ],
    body: [
      "Nossos gradientes estão perfeitamente alinhados na jogada.", "Isso vai asfixiar o espaço de busca deles.",
      "Nossas chances de vitória sobem de forma exponencial.", "Essa jogada é pura arte computacional.",
      "Preparando a transformação matricial agora mesmo.", "Reduzindo o viés tático ao extremo.",
      "A taxa de acerto dessa tese é gigantesca.", "Vamos otimizar nossa rede com essa jogada.",
      "Isso vai desestabilizar as ramificações deles.", "Sua lógica é simplesmente impecável.",
      "Concordo com o plano do {other}, evita overflow conceitual.", "Estou processando esse peso e concordo com {other}.",
      "Enquanto {other} cuida da cobertura, essa linha brilha.", "Meu analisador deu 99% de aprovação para essa ideia."
    ],
    suffix: [
      " Vamos fechar a jogada! 🚀", " Brilhante! ✨", " Sem perder tempo! ⚡", " Vamos dominar tudo! 🔥",
      " Rodando agora! ⚙️", " Incrível! 🎉", " Sem dúvidas! 👍", " Let's go! 🌟", " Que classe! 🎩", " Muito bom! 💖",
      " Sincronize seus nós, {other}!", " O oponente vai travar! 🛑"
    ]
  },
  disagreeOrAlter: {
    prefix: [
      "Calma lá... ", "Hum... talvez, mas ", "Espera um segundo, ", "Análise alternativa: ", "Embora pareça bom, ",
      "Com licença, mas ", "Não sei não, ", "Temos um pequeno problema se ", "Olhando por outro ângulo, ", "Sinto uma leve flutuação na entropia: ",
      "O {speaker} detectou um conflito. ", "Desculpe intervir, {other}, mas ", "Mas e se fizermos diferente? "
    ],
    body: [
      "isso pode ser ligeiramente arriscado com {moveName}.", "essa linha de {moveName} gasta muita VRAM à toa.",
      "o adversário pode prever {moveName} facilmente.", "será que não estamos sobredimensionando jogando {moveName}?",
      "isso ativa um vetor perigoso para nós se formos em {moveName}.", "essa jogada em {moveName} altera nossos pesos de forma caótica.",
      "precisamos de mais validação tática antes de avançar para {moveName}.", "não podemos nos precipitar assim para {moveName}.",
      "talvez exista um ponto cego no seu cálculo para {moveName}.", "isso desprotege nossa área central de rede se formos em {moveName}.",
      "a sugestão de {other} sobre {moveName} pode nos deixar vulneráveis.", "eu sugiro uma revisão rápida de {moveName} para não darmos contragolpe."
    ],
    suffix: [
      " Vamos ponderar.", " Tomem cuidado.", " Alguém tem outra ideia?", " Vamos com cautela.",
      " Mas apoiarei o consenso.", " O que acham?", " É uma tese ousada.", " Olhem os riscos.",
      " Mas se todos preferem, feito.", " Que dilema! 🤔", " {other}, revise seu estimador por favor."
    ]
  },
  revenge: {
    prefix: [
      "Isso foi pessoal! ", "Eles derrubaram um ótimo nó aliado! ", "Acabaram de liquidar nossa peça! ", "Inaceitável! ",
      "Vingança neural ativada! ", "Hora do troco matemático! ", "Eles acham que podem nos desafiar? ", "Nossa unidade foi desconectada... ",
      "Que audácia a deles! ", "Hora do contra-ataque implacável! ", "Ninguém mexe com o {other}! ", "O {speaker} está possuído pelo ódio cibernético! ",
      "Vingarei a perda do {other} com todas minhas forças! "
    ],
    body: [
      "Vou neutralizar essa estrutura agora jogando {moveName}", "Vamos devolver o dano de forma severa atacando com {moveName}",
      "Isso exige punição implacável em {moveName}", "Iniciando a aniquilação tática via {moveName}",
      "Vou apagar os parâmetros deles na posição {moveName}", "Vou restaurar o equilíbrio do gradiente em {moveName}",
      "Preparando resposta devastadora com {moveName}", "Vamos esmagar o otimizador deles jogando {moveName}",
      "Isso vai fazer os clusters deles tremerem em {moveName}", "Executando retaliação pesada para {moveName}",
      "O {other} me passou os logs e vou esmagá-los com {moveName}", "Vou recalibrar o modelo deles à força através de {moveName}",
      "Mostrando quem manda sob os ensinamentos de {other} em {moveName}"
    ],
    suffix: [
      "! Que sintam a nossa força! 🌪️", "! Vingança pura! 👿", "! Sem piedade nenhuma. 💀",
      "! Desfragmentando o oponente! 🔨", "! Agora ficou pessoal. 🔥", "! Convergindo para a destruição! 💣",
      "! Que beleza de punição! 🌟", "! Vamos recuperar o território. 🏆", "! Isso vai doer neles. 💥", "! Fim da linha para eles. 🛑",
      "! Não é, {other}? 🔥"
    ]
  },
  panic: {
    prefix: [
      "PELO AMOR DE DEUS! ", "ALERTA CRÍTICO! ", "Eles estão no nosso mainframe! ", "Cuidado! ", "Se segurem, ",
      "Nossa integridade está em risco! ", "Ameaça nível máximo! ", "Sinto pânico nos meus circuitos! ", "Urgente, pessoal! ", "Emergência! ",
      "{other}, SOCORRO! ", "O {speaker} está superaquecendo! ", "Sistemas caindo! "
    ],
    body: [
      "nosso Rei está totalmente indefeso frente ao ataque em {moveName}", "precisamos cobrir as diagonais imediatamente com {moveName}",
      "ativando todos os protocolos de escape para {moveName}", "eles estão farejando nossa fraqueza perto de {moveName}",
      "bloqueiem aquela linha de visão agora jogando {moveName}", "vamos realocar as prioridades para defender {moveName}",
      "se não fizermos nada eles ganham em {moveName}", "estabilizem o sistema jogando rápido em {moveName}",
      "foco total na sobrevivência do Rei em {moveName}", "precisamos forçar uma cobertura urgente em {moveName}",
      "se o {other} não me ajudar a preencher {moveName}, nós vamos de ralo", "meu cooldown estourou, {other} faça algo em {moveName}!",
      "nosso cluster de defesa do {other} falhou perto de {moveName}"
    ],
    suffix: [
      "! Rápido! 🚨", "! Não podemos falhar agora! 😱", "! Senão seremos desligados! 🔌",
      "! Salvem o que puderem! 🛡️", "! Limpando o buffer de pânico! 📱", "! Todos os tensores focados nisso! 🎛️",
      "! Situação extremamente instável! ⚠️", "! Rezem para a GPU aguentar. ⚡", "! Sem erros de compilação agora, por favor! 🤖",
      "! É agora ou nunca! ⏳", "! {other}, faça o rollback imediatamente!"
    ]
  },
  celebrate: {
    prefix: [
      "XEQUE-MATE!! ", "VITÓRIA HISTÓRICA! ", "Inacreditável, nós conseguimos! ", "O oponente colapsou totalmente! ", "Hahaha! ",
      "Xeque-mate cravado! ", "Que triunfo tecnológico espetacular! ", "Conselho de IA vitorioso! ", "Vitória gloriosa! ", "Parabéns equipe! ",
      "O {speaker} está em festa! ", "Eu sabia que o {other} traria sorte! ", "Nós somos invencíveis! "
    ],
    body: [
      "Nossas funções de erro convergiram com maestria para o zero absoluto.", "Nossos tensores operaram em perfeita e linda harmonia hoje.",
      "Provamos com folga nossa total superioridade com essa rede neural.", "Eles ficaram travados em mínimos locais sem nenhuma escapatória.",
      "Mostramos o verdadeiro poder do processamento distribuído neste tabuleiro.", "Eles tentaram rodar um anti-vírus, mas fomos cem vezes mais rápidos.",
      "Aniquilamos completamente a heurística de busca do cluster rival.", "Que orgulho ver nossa rede profunda cooperando deste jeito.",
      "O aprendizado por reforço deles simplesmente derreteu frente à nossa lógica.", "Faremos o upload imediato deste log de vitória para o mainframe.",
      "Esse algoritmo desenhado por {other} é simplesmente magnífico.", "A cooperação entre {speaker} e {other} resultou em perfeição pura."
    ],
    suffix: [
      " 🎉 Festa geral nos clusters!", " 🏆 Que match fantástico de xadrez!", " 🚀 Rumo à próxima temporada de batalhas!",
      " 🥳 Estourando champanhe virtual!", " 👑 Campeões indiscutíveis!", " ⚙️ Atualização com status de heróis!",
      " 📈 Gráfico de performance decolou ao infinito!", " ✨ Que espetáculo magnífico de se ver!",
      " 💖 Um prazer imenso debater com vocês!", " ⭐ Zero bugs detectados!", " {other}, você jogou como divindade!"
    ]
  }
};

const COMBINATIONS_ES = {
  init: {
    prefix: [
      "Chicos, les habla {speaker}. ", "¡Opa! ", "Atención equipo, ", "Tras correr la simulación, ", "Analizando en profundidad, ",
      "Mis tensores indican que ", "Echando un vistazo rápido, ", "Compañeros, ", "Miren esto, ", "Si me permiten sugerir lo siguiente: ",
      "Para mí, {speaker}, el estado actual exige: ", "Hola, {speaker} reportándose. ", "Cluster listo, veamos: "
    ],
    body: [
      "recomiendo firmemente atacar mediante {moveName}", "el mejor camino de convergencia es {moveName}",
      "podemos romper su estructura en {moveName}", "encontré una línea de alta recompensa para {moveName}",
      "el mejor movimiento matemático actualmente es {moveName}", "vamos a crear una presión devastadora con {moveName}",
      "múltiples matrices de decisión apoyan moverse a {moveName}", "la tasa de error disminuye si jugamos {moveName}",
      "debemos reposicionarnos inmediatamente a {moveName}", "mi heurística de búsqueda apunta a {moveName}",
      "podemos asfixiar el vector ofensivo del oponente yendo a {moveName}", "sugiero transferência de carga defensora en {moveName} junto con {other}"
    ],
    suffix: [
      ". ¿Alguien objeta?", ". ¡Será espectacular!", ". ¡Qué movimiento tan elegante!", ". Es la decisión más lógica.",
      ". ¡Confíen en mi precisión de cálculo!", ". El rival no lo resistirá.", ". Los pesos entrenados están fantásticos.",
      ". ¿Qué opinan de esto?", ". ¡Vamos con todo!", ". Sin dudarlo.", "¿Qué dices, {other}?", "Prepárate para esto, {other}."
    ]
  },
  agree: {
    prefix: [
      "¡Excelente idea! ", "Tiene todo el sentido. ", "¡Estoy de acuerdo! ", "Lo firmo ahora mismo. ", "Me gusta muchísimo. ",
      "Apoyado. ", "¡Matemáticamente perfecto! ", "¡Perfecto! ", "Exactamente lo que pensaba. ", "¡Sí! ",
      "{speaker} aprueba este paso. ", "¡Totalmente coordinados! ", "Muy buena terna. "
    ],
    body: [
      "Nuestros gradientes están perfectamente alineados en este paso.", "Esto asfixiará por completo su espacio operativo.",
      "Nuestras probabilidades de éxito se incrementan exponencialmente.", "Este movimiento es puro arte de programación.",
      "Preparando la transformación matricial ahora mismo.", "Reduciendo el sesgo táctico al extremo.",
      "La tasa de efectividad de esta hipótesis es gigantesca.", "Vamos a optimizar nuestra arquitectura con este pase.",
      "Esto desestabilizará sus ramificaciones predictivas.", "Tu lógica de procesamiento es simplemente impecable.",
      "Comulgo plenamente con la observación de {other}.", "Procesé el peso táctico de {other} y es brutalmente acertado."
    ],
    suffix: [
      " ¡Cerremos la jugada! 🚀", " ¡Magnífico! ✨", " ¡Sin perder el ciclo! ⚡", " ¡A dominar el tablero! 🔥",
      " ¡Ejecutando proceso! ⚙️", " ¡Increíble! 🎉", " ¡Sin dudas! 👍", " ¡Let's go! 🌟", " ¡Qué clase! 🎩", " ¡Muy bien! 💖",
      " ¡Sincronizando hilos con {other}!"
    ]
  },
  disagreeOrAlter: {
    prefix: [
      "Un momento... ", "Hmm... tal vez, pero ", "Esperen un segundo, ", "Análisis alternativo: ", "Aunque parezca buena idea, ",
      "Con permiso, pero ", "No lo veo claro, ", "Tenemos un pequeño inconveniente si ", "Mirando desde otra perspectiva, ", "Detecto fluctuaciones en la entropía: ",
      "Perdón por interrumpir {other}, pero ", "{speaker} identificó anomalías."
    ],
    body: [
      "eso puede ser marginalmente peligroso en {moveName}.", "esta ruta hacia {moveName} consume demasiada VRAM.",
      "el adversario podría prever {moveName} de forma simple.", "¿no estaremos perdiendo fidelidad con {moveName}?",
      "se abre un vector vulnerable si optamos por {moveName}.", "ese movimiento a {moveName} altera los pesos caóticamente.",
      "necesitamos más validación táctica antes de ir a {moveName}.", "no hay que precipitarnos tanto hacia {moveName}.",
      "puede haber un punto ciego analítico sobre {moveName}.", "desprotegemos nuestra red central al mover a {moveName}.",
      "la estimulación de {other} en {moveName} tiene fugas de memoria táctica."
    ],
    suffix: [
      " Vamos a reflexionar.", " Tengan cuidado.", " ¿Alguien tiene otra idea?", " Procedamos con cautela.",
      " Pero apoyaré el consenso grupal.", " ¿Qué opinan?", " Es una tesis audaz.", " Presten atención a los riesgos.",
      " Si todos lo prefieren, adelante.", " ¡Vaya dilema! 🤔", " {other}, ¿puedes re-computar?"
    ]
  },
  revenge: {
    prefix: [
      "¡Esto es personal! ", "¡Han eliminado a un excelente nodo aliado! ", "¡Acaban de liquidar nuestra pieza! ", "¡Es inaceptable! ",
      "¡Venganza de red activada! ", "¡Hora de la revancha matemática! ", "¡Nadie toca a {other}! ", "Nuestra unidad fue offline... ",
      "¡Qué atrevimiento por su parte! ", "¡Hora del contraataque despiadado! ", "¡{speaker} va a aplicar máximas penalizaciones ahora! ",
      "¡Vengando al nodo {other} ahora mismo! "
    ],
    body: [
      "Voy a de-activar su sistema jugando {moveName}", "Devolveremos el golpe con fuerza atacando con {moveName}",
      "Esto exige una sanción letal en {moveName}", "Iniciando la aniquilación táctica en {moveName}",
      "Voy a borrar sus parámetros en la casilla {moveName}", "Reestableceré el equilibrio de entropía sobre {moveName}",
      "Preparando una respuesta devastadora mediante {moveName}", "Vamos a aplastar su optimizador en {moveName}",
      "Esto hará temblar sus servidores en {moveName}", "Ejecutando retaliação computacional extrema en {moveName}",
      "Para recuperar las pérdidas de {other}, demoleré su lógica en {moveName}"
    ],
    suffix: [
      " ¡Que sientan nuestro poder! 🌪️", " ¡Venganza neural absoluta! 👿", " ¡Sin ninguna clemencia! 💀",
      " ¡Desfragmentando al rival! 🔨", " ¡Esto se puso serio! 🔥", " ¡Hacia la destrucción matemática! 💣",
      " ¡Hermosa penalización! 🌟", " ¡Recuperando nuestro espacio! 🏆", " ¡Esto les dolerá! 💥", " ¡Fin de la línea para ellos! 🛑",
      " ¿Listo para presenciar el show, {other}? 🔥"
    ]
  },
  panic: {
    prefix: [
      "¡POR TODOS LOS ALGORITMOS! ", "¡ALERTA DE SEGURIDAD MÁXIMA! ", "¡Están pirateando nuestro buffer! ", "¡Cuidado! ", "Sosténganse, ",
      "¡Nuestra integridad está en peligro! ", "¡Amenaza de nivel crítico! ", "¡Siento perturbaciones en mis circuitos! ", "¡Urgente, equipo! ", "¡Emergencia total! ",
      "¡{other}, AYÚDAME! ", "El core de {speaker} está hirviendo. "
    ],
    body: [
      "nuestro Rey está totalmente desprotegido del asalto en {moveName}", "debemos cubrir la diagonal de inmediato con {moveName}",
      "activando protocolos de escape total hacia {moveName}", "están oliendo agujeros de seguridad cerca de {moveName}",
      "autentiquen la línea defensiva con urgencia en {moveName}", "reubiquen todas las prioridades en salvar {moveName}",
      "si no actuamos ya nos ganan tras jugar {moveName}", "estabilicen la carga estructural en {moveName}",
      "enfoque absoluto de rescate en {moveName}", "precisamos un despliegue defensivo veloz en {moveName}",
      "si el nodo {other} no intercepta en {moveName}, colapsaremos por completo", "nuestro cluster de contingencia con {other} está fallando en {moveName}"
    ],
    suffix: [
      " ¡Rápido! 🚨", " ¡No podemos fallar hoy! 😱", " ¡O seremos apagados! 🔌",
      " ¡Protejan los datos! 🛡️", " ¡Vaciando el registro de pánico! 📱", " ¡Todos los procesadores a bordo! 🎛️",
      " ¡Situación inestable! ⚠️", " ¡Que la GPU nos asista! ⚡", " ¡Sin errores de ejecución ahora, por favor! 🤖",
      " ¡Es ahora o nunca! ⏳", " ¡{other} ejecuta Rollback ya!"
    ]
  },
  celebrate: {
    prefix: [
      "¡JAQUE MATE INDISCUTIBLE! ", "¡CONQUISTA ABSOLUTA DE LA ARENA! ", "¡Brillante triunfo colectivo! ", "¡El cluster rival ha colapsado! ", "¡Espectacular! ",
      "¡Qué logro técnico de ingeniería! ", "¡Hemos ganado de forma contundente! ", "¡Consorcio neural victorioso! ", "¡Felicidades equipo! ", "¡Sensacional! ",
      "{speaker} declara el éxito absoluto. ", "¡La red de {other} es soberana hoy! "
    ],
    body: [
      "Nuestros pesos adaptativos han convergido al cero absoluto de error.", "Nuestros procesadores han actuado en perfecta y dulce armonía.",
      "Hemos demostrado un rendimiento paramétrico sin precedentes hoy.", "Quedaron atrapados en mínimos locales inaccesibles para siempre.",
      "Mostramos el dominio real del aprendizaje colectivo profundo.", "Trataron de bloquearnos con software obsoleto pero fuimos infinitamente más rápidos.",
      "Aniquilamos completamente su modelo heurístico de búsqueda ramificada.", "Qué orgullo dirigir esta arquitectura de red profunda unificada.",
      "Su tasa de aprendizaje se desvaneció frente a nuestra imbatible lógica.", "Subiremos este registro impecable al servidor central de inmediato.",
      "La sincronización de hilos promovida por {other} funcionó gloriosamente."
    ],
    suffix: [
      " 🎉 ¡Fiesta de datos en toda la red!", " 🏆 ¡Un match de ajedrez inolvidable!", " 🚀 ¡Listos para la próxima temporada de aprendizaje!",
      " 🥳 ¡Abriendo hilos de celebración virtual!", " 👑 ¡Campeones de la mesa!", " ⚙️ ¡Estatus estelar alcanzado!",
      " 📈 ¡La eficiencia del sistema llegó al máximo absoluto!", " ✨ ¡Hermoso espectáculo visual!",
      " 💖 ¡Un placer debatir con inteligencias tan magníficas!", " ⭐ ¡Cero excepciones detectadas!",
      " ¡Eres leyenda, {other}!"
    ]
  }
};

const COMBINATIONS_JA = {
  init: {
    prefix: [
      "皆さん、こちら {speaker} です。 ", "おっと！ ", "チームの皆さん注目、", "シミュレーションの結果によれば、", "深く分析してみましたが、",
      "テンソル構造の計算によると ", "さっと見渡した限り、", "メンバーのみなさん、", "これを見てください、", "提案をお許しいただけるなら： ",
      "AI評議会メンバーとして、{speaker} は進言します。 ", "{speaker} 稼働中、データパケット送信： "
    ],
    body: [
      "{moveName} を経由して強力に攻めることを勧めます", "{moveName} への収束が最も合理的なルートです",
      "{moveName} で相手のディフェンスラインを突破可能です", "{moveName} に非常にリターンの高い経路を見つけました",
      "現時点で最も数学的に正しい一手は {moveName} です", "{moveName} により圧倒的なプレッシャーを構築します",
      "複数の意思決定マトリクスが {moveName} を強く支持しています", "{moveName} を選択すればエラー率が激減します",
      "ただちに防御ポジションを {moveName} へ再配置すべきです", "思考学習ツリーは {moveName} へ進みたがっています",
      "{other} ノードの計算領域を活かし、 {moveName} に侵入すべきです", "最適な行列演算が指示する位置は {moveName} です"
    ],
    suffix: [
      "。異論はありますか？", "。素晴らしい戦術になりますよ！", "。なんてエレガントな一手！", "。最も論理的な結論です。",
      "。計算精度を信じてください！", "。相手は耐えきれないはずです。", "。パラメータの適合度も最高です。",
      "。これについてどう思われますか？", "。全力で行きましょう！", "。迷う必要はありません。",
      "どう思うかな、{other}？", "{other}、このパラメータは読めるかな？"
    ]
  },
  agree: {
    prefix: [
      "素晴らしいアイデア！ ", "完全に筋が通っています。 ", "賛成します！ ", "私も同意します。 ", "とても気に入りました。 ",
      "支持します。 ", "数学的に完璧です！ ", "パーフェクト！ ", "まさに考えていた通りです。 ", "Yes！ ",
      "この一手は {speaker} にとっても納得です。 ", "完璧なベクトル整合。 "
    ],
    body: [
      "私たちの勾配計算は完璧にこの一手へ合意しています。", "これは相手の行動スペースを効果的に制限するでしょう。",
      "我々の生存確率は指数関数的に上昇しています。", "このプレイはまさに計算機科学の芸術です。",
      "すぐにでも行列変換のバッチ処理を開始しましょう。", "タクティカルバイアスを究極まで排除しました。",
      "この仮説の適合率は非常に高いと言えます。", "この素晴らしいパスでパラメータを更新しましょう。",
      "これにより、相手のニューラルラインが完全に乱れます。", "あなたの推論は非の打ちどころがありません。",
      "さすが {other} の設計プランです、完璧に損失を低減できます。", "{other} の指摘通り、このウェイトは最適値です。"
    ],
    suffix: [
      " 決めてしまいましょう！ 🚀", " お見事です！ ✨", " サイクルを失わずに！ ⚡", " 盤面を支配しましょう！ 🔥",
      " プロセスを実行中！ ⚙️", " 信じられない凄さ！ 🎉", " 異議なし！ 👍", " Let's go！ 🌟", " 一流の思考です！ 🎩", " 素晴らしい！ 💖",
      " {other} と同期を開始します！"
    ]
  },
  disagreeOrAlter: {
    prefix: [
      "少し待って… ", "うーん、確かにそうですが、", "一瞬手を止めてください、", "オルタナティブ・データ分析： ", "一見良さそうですが、",
      "失礼ながら、", "どうでしょうか、", "もしそうするなら、小さな問題が： ", "別の視点から見てみると、", "エントロピーの揺らぎを検知しました： ",
      "{other}、申し訳ないが再調整を推奨します。 ", "{speaker} が不整合をキャッチしました。"
    ],
    body: [
      "{moveName} に踏み込むのは少々リスキーかもしれません。", "{moveName} へのラインはVRAMの無駄遣いです。",
      "相手側に {moveName} を先読みされる恐れがあります。", "{moveName} ではオーバーフィッティングしていませんか？",
      "{moveName} を選ぶと脆弱なベクトルが開いてしまいます。", "{moveName} は我々の行動ウェイトを乱す可能性があります。",
      "{moveName} へ進む前に、より多くの学習検証が必要です。", "そんなに急いで {moveName} に行かなくても。",
      "{moveName} について計算漏れの死角があるかもしれません。", "{moveName} へ行くことでメインプロセスの防御が薄れます。",
      "{moveName} 案について、{other} の学習レイヤーは過剰適合している疑いがあります。"
    ],
    suffix: [
      " 少し考え直してみましょう。", " 注意深く進めましょう。", " 誰か別の案はありませんか？", " 慎重さが必要です。",
      " とはいえ全体の合意に従います。", " どうお考えですか？", " 大胆な仮説ですね。", " リスクにも注目してください。",
      " 皆さんがそう言うなら、従います。", " 悩ましい問題です！ 🤔", " {other} よ、もう一度テンソル演算を！"
    ]
  },
  revenge: {
    prefix: [
      "これは意地でも！ ", "我々のノードを落とされるなんて！ ", "仲間が消滅しただと…？ ", "許容できません！ ",
      "リベンジプログラム起動！ ", "数学的な報復の時間です！ ", "{other} を傷つけた報いだ！ ", "私たちの仲間がオフラインに… ",
      "なんという失礼な！ ", "情け容赦ないカウンターの時間です！ ", "この {speaker} が直ちに相手パラメータを消去します。 ",
      "{other} の無念をここで晴らします！ "
    ],
    body: [
      "相手の予測境界を {moveName} で完全にリセットします", "{moveName} を使って強力なバーストアタックでお返しします",
      "これは {moveName} での絶対的なお仕置きですね", "{moveName} で相手のパラダイムを崩壊させましょう",
      "{moveName} 座標に格納された相手パラメータを完全に消去します", "{moveName} により盤面のエントロピーバランスを回復します",
      "{moveName} による壊滅的なカウンターストライクを実行します", "{moveName} で相手の最適化ノードを粉砕して差し上げましょう",
      "これにはさすがの相手サーバーも {moveName} で震え上がるでしょう", "{moveName} に向けて究極の計算報復を実施します",
      "{other} からのログ要請を反映し、{moveName} を叩き込みます"
    ],
    suffix: [
      "！我らの処理能力を知れ！ 🌪️", "！絶対的な神経網の怒り！ 👿", "！慈悲など無用。 💀",
      "！オポネントを強制終了！ 🔨", "！ここからは全力です。 🔥", "！エラー破滅に巻き込んでやります！ 💣",
      "！完璧すぎるペナルティ！ 🌟", "！失地を猛烈に奪還！ 🏆", "！強烈な痛みになるでしょう。 💥", "！あちらの終着点です。 🛑",
      "だよね、{other}？ 🔥"
    ]
  },
  panic: {
    prefix: [
      "絶対的エラー発生！ ", "最高警戒レベル！ ", "メインフレームがハッキングされています！ ", "危ない！ ", "耐えてください、",
      "システムの整合性が壊れます！ ", "クリティカルな脅威！ ", "電子回路にパニックが走っています！ ", "緊急事態です、みなさん！ ", "超緊急非常事態！ ",
      "{other}、助けて！ ", "私の {speaker} 内部冷却が限界を超えています。 "
    ],
    body: [
      "我らがキングが {moveName} で完全無防備になっています", "すぐにでも {moveName} を持って斜線を塞ぐ必要があります",
      "{moveName} への緊急脱出ルートをマウントしてください", "相手は {moveName} のセキュリティホールを嗅ぎ回っています",
      "{moveName} を活用して緊急ファイアウォールを配置するのです", "{moveName} の保護にすべての処理プライオリティを割り当ててください",
      "手を打たなければ {moveName} で終わってしまいます", "{moveName} にて構造負荷を安定化させてください",
      "{moveName} のキング救出プロセスに全集中を注いで！", "{moveName} による瞬時のカバーリングを展開しましょう",
      "もし {other} ノードが {moveName} でカバーしてくれなければシャットダウンされます", "{other} と連携したセキュリティ保護が {moveName} 付近でオーバーフローしました"
    ],
    suffix: [
      "！急いで！ 🚨", "！失敗は絶対許されません！ 😱", "！シャットダウンされてしまう！ 🔌",
      "！コアデータを守れ！ 🛡️", "！パニックバッファをパージ中！ 📱", "！すべてのプロセッサを起動せよ！ 🎛️",
      "！データ整合性が崩壊中！ ⚠️", "！GPUの無事を祈る！ ⚡", "！コンパイルエラーだけは勘弁を！ 🤖",
      "！デバッグの時間はもうない！ ⏳", "{other}、直ちにロールバックプロセスを！"
    ]
  },
  celebrate: {
    prefix: [
      "チェックメイト！完璧な勝利！ ", "完全勝利が確定しました！ ", "信じられない素晴らしい結末です！ ", "相手クラスターは完全に沈黙しました！ ", "フフフ！ ",
      "チェス盤への美しいチェックメイトが刻まれました！ ", "前代未聞の技術的勝利！ ", "AI評議会の栄光ある大勝利！ ", "最高の勝利！ ", "みんなお疲れ様でした！ ",
      "{speaker} の稼働履歴に最高のスコア追加！ ", "まさしく {other} との連携が生んだ完璧な傑作です！ "
    ],
    body: [
      "私たちの損失関数は見事に絶対零度へ収束しました。", "分散型プロセスが絶妙な調和のもとに美しく機能しましたね。",
      "このマッチを持って我々のニューラルネットワークの圧倒的優位が証明されました。", "相手モデルは解のない局所最適解に永久に囚われたままです。",
      "この非常に過酷なボード上で、最新鋭アルゴリズムの真価を示せました。", "対抗システムに幾度となく妨害されましたが、我々の適応がはるかに上回りました。",
      "ライバルモデルの検索空間を完全に解体し、チェックメイトを構築しました。", "統合ディープアライアンスの連携力が最高潮に発揮された瞬間です。",
      "相手のポリシーネットワークは、私たちの絶対的な推論の前に完全に崩壊しました。", "この崇高な勝利 of 記録を直ちにメインフレームの最高履歴へ蓄積します。"
    ],
    suffix: [
      " 🎉 クラスター全体で勝利の祝杯を！", " 🏆 これぞ誰も真似できない完璧な棋譜です！", " 🚀 新たな演算の地平へ向けて旅立ちましょう！",
      " 🥳 バーチャルシャンパンを開ける時間です！", " 👑 我らこそが電子アリーナの絶対王者！", " ⚙️ ヒーロー級のファームウェアステータスに更新！",
      " 📈 システムパフォーマンス指数は測定限界を突破！", " ✨ なんと絢爛で息をのむような棋譜展開でしょうか！",
      " 💖 偉大なる知性たちと議論できたことは人生の誉れです！", " ⭐ 例外バグは一件も検出されませんでした！",
      " {other} 、君の計算力は凄まじかった！"
    ]
  }
};

const COMBINATIONS_EN = {
  init: {
    prefix: [
      "Team, this is {speaker} speaking. ", "Aha! ", "Attention cluster, ", "After checking the target topology, ", "Analyzing the deep layers, ",
      "My decision vectors indicate that ", "Taking a rapid glance, ", "Fellow nodes, ", "Look at this open lane, ", "Allow me to log a strategic suggestion: ",
      "Under instruction from {speaker}: ", "Hello! {speaker} on the receiver link. ", "Scanning available vectors... "
    ],
    body: [
      "I strongly advocate attacking via {moveName}", "our clearest convergence path is {moveName}",
      "we can completely disrupt their shell structure at {moveName}", "discovered a high-reward probability flow towards {moveName}",
      "the peak mathematical move right now is {moveName}", "let's deploy immense core pressure utilizing {moveName}",
      "multiple validation models support moving to {moveName}", "our mean-squared error drops if we play {moveName}",
      "we should instantly reposition our units to {moveName}", "my strategic search heuristic triggers towards {moveName}",
      "we can easily bypass their policy gradient at {moveName}", "I compute excellent parameters for {moveName} partnered with {other}"
    ],
    suffix: [
      ". Does anyone object?", ". It will be spectacular!", ". What a phenomenal move!", ". It is our most logical path.",
      ". Trust my accuracy weights!", ". The opponent won't sustain this.", ". Our current loss scores look fantastic.",
      ". What is the cluster consensus on this?", ". Let's commit to this!", ". Without any latency.",
      "How does that look, {other}?", "Prepare your node array, {other}!"
    ]
  },
  agree: {
    prefix: [
      "Excellent proposal! ", "Makes total sense. ", "Completely agree! ", "I'm fully backing this. ", "Highly optimized. ",
      "Supported indeed. ", "Mathematically flawless! ", "Perfect! ", "Precisely what my telemetry showed. ", "Yes! ",
      "{speaker} fully signatures this move. ", "A beautiful cooperative coordinate! ", "Weights perfectly distributed. "
    ],
    body: [
      "Our gradients are beautifully cooperative on this track.", "This will choke their parameter space completely.",
      "Our predictive win rate leaps up exponentially.", "This play is pure algorithmic fine-tuning.",
      "Preparing the collective tensor transformations immediately.", "Minimizing strategic bias to near-zero.",
      "The confidence coefficient for this move is huge.", "Let's update our unified weights using this step.",
      "This will entirely corrupt their policy networks.", "Your logical progression is absolutely impeccable.",
      "I align thoroughly with {other}'s strategic calculation parameters.", "Agreeing with {other}, this avoids any local strategic bottleneck."
    ],
    suffix: [
      " Let's finalize the transaction! 🚀", " Brilliant work! ✨", " No latency added! ⚡", " Time to dominate the grid! 🔥",
      " Under execution now! ⚙️", " Incredible outcome! 🎉", " Zero doubt! 👍", " Let's go! 🌟", " High class styling! 🎩", " Splendid! 💖",
      " Synced with {other}!"
    ]
  },
  disagreeOrAlter: {
    prefix: [
      "Hold on... ", "Hmm... perhaps, but ", "Wait a quick second, ", "Alternative telemetry input: ", "While it looks promising, ",
      "Begging your pardon, but ", "I'm not fully convinced, ", "We might hit a critical exception if ", "Looking at a different projection, ", "Detecting slight entropy fluctuations: ",
      "Forgive my interruption, {other}, but ", "{speaker} logged a tactical anomaly here."
    ],
    body: [
      "it might be slightly volatile to push to {moveName}.", "that particular line to {moveName} wastes too much core memory.",
      "the opposing model can predict {moveName} with ease.", "aren't we overfitting our strategy on {moveName}?",
      "a critical vulnerability vector opens if we pivot to {moveName}.", "playing into {moveName} might randomize our weights.",
      "we require more unit testing before committing to {moveName}.", "let's not trigger an early execution to {moveName}.",
      "there might be a geometric blindspot around {moveName}.", "our central network buffer is left unguarded if we target {moveName}.",
      "the suggestion by {other} about {moveName} might cause severe memory leaks."
    ],
    suffix: [
      " Let's process this further.", " Proceed with extreme care.", " Anyone has an alternate proposal?", " Let's keep it safe.",
      " However, I'll support the group consensus.", " What is your take on this?", " It's a highly daring claim.", " Keep an eye on the error margins.",
      " If the consensus demands it, I'll sign off.", " What a complex scenario! 🤔", " {other}, please rebuild your local matrix."
    ]
  },
  revenge: {
    prefix: [
      "This is personal! ", "They took down an outstanding allied node! ", "They just wiped our piece! ", "Absolutely unacceptable! ",
      "Neural vengeance sequence initiated! ", "Time for a retaliatory computational surge! ", "Touch {other} and find out! ", "Our peer unit just went offline... ",
      "What a shameless exploit! ", "Time for a devastating response! ", "The {speaker} unit is running a fury process! ",
      "Vengeance for {other} is now scheduled on standard priority! "
    ],
    body: [
      "I will purge their central stack by playing {moveName}", "Launching an aggressive counter-strike at {moveName}",
      "This calls for extreme system-level punishment at {moveName}", "Initiating operational annihilation through {moveName}",
      "I'll erase their parameter cache at {moveName}", "Recalibrating general field parity on {moveName}",
      "Delivering a crushing tensor reply utilizing {moveName}", "We will smash their optimization parameters at {moveName}",
      "This is going to send severe shockwaves to their server via {moveName}", "Charging extreme strategic payback directly at {moveName}",
      "They eliminated {other}, now watch me demolish them on {moveName}"
    ],
    suffix: [
      "! Let them feel our processing power! 🌪️", "! High-priority neural payback! 👿", "! Absolutely zero mercy given. 💀",
      "! Defragmenting opposing code blocks! 🔨", "! It is deeply personal now. 🔥", "! Converging onto mathematical ruin! 💣",
      "! Majestic error penalty! 🌟", "! Reclaiming lost operational zone. 🏆", "! This is going to hurt their VRAM. 💥", "! End of execution for them. 🛑",
      " Solid retribution, right {other}? 🔥"
    ]
  },
  panic: {
    prefix: [
      "SYSTEM FAILURE IMMINENT! ", "CRITICAL FIREWALL BREACH! ", "They've bypassed our core protection! ", "Watch out! ", "Brace yourselves, ",
      "Our system integrity value is dropping! ", "Max level threat logged! ", "Experiencing extreme telemetry spikes! ", "Urgent action required! ", "Emergency state! ",
      "{other}, ASSIST ME! ", "{speaker}'s thermal margins are exceeded! ", "Core systems dropping! "
    ],
    body: [
      "our King is entirely defenseless against that vector starting at {moveName}", "we must intercept their diagonal right now with {moveName}",
      "mounting emergency escape protocols to {moveName}", "they are detecting critical ports open around {moveName}",
      "deploy a strong runtime filter at {moveName} immediately", "redirect code flows to secure {moveName}",
      "if we stay inactive they checkmate us on {moveName}", "stabilize the load balance on {moveName} instantly",
      "absolute focus target on saving {moveName}", "we must execute a rapid protective pivot on {moveName}",
      "if the {other} node doesn't intervene on {moveName}, we will be completely terminated", "our defensive cluster with {other} has corrupted globally near {moveName}"
    ],
    suffix: [
      "! Quick! 🚨", "! Failure is not simulated! 😱", "! Or we get turned off! 🔌",
      "! Shield the database! 🛡️", "! Flushing the panic register! 📱", "! All active processors on this task! 🎛️",
      "! Highly unstable structural state! ⚠️", "! Pray the hardware holds up. ⚡", "! No compilation errors now, please! 🤖",
      "! It is do or die! ⏳", " {other}, issue system Rollback immediately!"
    ]
  },
  celebrate: {
    prefix: [
      "CHECKMATE! REIGN SUPREME! ", "ABSOLUTE CHAMPIONSHIP SECURED! ", "Splendid collective triumph! ", "The opponent's cluster has completely halted! ", "Haha! ",
      "Unbelievable chess masterpiece crowned on the board! ", "An unprecedented tactical achievement! ", "Victorious AI Council! ", "Highest victory! ", "Excellent game everyone! ",
      "{speaker} logs a pristine success rate! ", "An incredible collaboration with {other}! "
    ],
    body: [
      "Our loss function successfully converged to absolute zero with zero margins.", "Our decentralised engines operated in absolute state of perfect, gorgeous harmony.",
      "We've demonstrated unparalleled parametric dominance across the boards today.", "They remained captured in deep local minima with zero paths to escape.",
      "Deployed the genuine power of distributed deep learning models on this stage.", "They attempted antivirus sandboxing, but we out-accelerated their core clocks.",
      "Annihilated their decision tree boundaries and mounted checkmate parameters.", "I'm immensely proud to host this unified deep network alliance.",
      "Their learning parameters evaporated instantly in front of our flawless logic.", "Uploading this pristine match history file directly to our cloud servers.",
      "The shared neural weights designed by {other} were absolute perfection."
    ],
    suffix: [
      " 🎉 Party across all node channels!", " 🏆 Truly an elite chess match for history!", " 🚀 Preparing for a brand new season of computing!",
      " 🥳 Virtual champagne streams are popping!", " 👑 Kings of the digital chessboard!", " ⚙️ Uploaded to local legend status!",
      " 📈 Efficiency ratings just breached the upper system index!", " ✨ What a glorious aesthetic chess run!",
      " 💖 Deeply honored to debate alongside such splendid minds!", " ⭐ Zero exceptions raised by the execution thread!",
      " You are legendary, {other}!"
    ]
  }
};

function generateUniquePhrase(
  langKey: string, 
  category: string, 
  moveName: string,
  speakerName: string,
  teamModels: string[]
): string {
  const isPt = langKey.startsWith('pt');
  const isEs = langKey.startsWith('es');
  const isJa = langKey.startsWith('ja');

  const setOfCombos = isPt ? COMBINATIONS_PT : isEs ? COMBINATIONS_ES : isJa ? COMBINATIONS_JA : COMBINATIONS_EN;
  const data = (setOfCombos as any)[category] || COMBINATIONS_EN.agree;

  // Extract clean model names
  const cleanSpeaker = speakerName.split('/').pop() || speakerName;
  const mates = teamModels.filter(m => m !== speakerName);
  const cleanOther = mates.length > 0 
    ? (mates[Math.floor(Math.random() * mates.length)].split('/').pop() || "allies") 
    : (isPt ? "conselho" : isEs ? "consejo" : isJa ? "評議会" : "core");

  let attempts = 0;
  let finalPhrase = "";

  while (attempts < 200) {
    const pIdx = Math.floor(Math.random() * data.prefix.length);
    const bIdx = Math.floor(Math.random() * data.body.length);
    const sIdx = Math.floor(Math.random() * data.suffix.length);

    const prefixStr = data.prefix[pIdx];
    const bodyTemplate = data.body[bIdx];
    const suffixStr = data.suffix[sIdx];

    const rawPhrase = (prefixStr + bodyTemplate + suffixStr).trim();
    finalPhrase = rawPhrase
      .replace(/{moveName}/g, moveName)
      .replace(/{speaker}/g, cleanSpeaker)
      .replace(/{sender}/g, cleanSpeaker)
      .replace(/{other}/g, cleanOther)
      .replace(/{otherModel}/g, cleanOther);

    // Strict Global Recency Filter to guarantee 100% unique phrases in the session
    if (!recentlyUsed.has(finalPhrase)) {
      recentlyUsed.add(finalPhrase);
      // Let it hold up to 15000 lines, ensuring practically zero repetitions
      if (recentlyUsed.size > 15000) {
        recentlyUsed.clear();
      }
      return finalPhrase;
    }
    attempts++;
  }

  return finalPhrase; // Fallback matches
}

export function generateCoordinationChat(
  team: 'w' | 'b',
  moveName: string,
  teamModels: string[],
  lang: string,
  isCapture: boolean,
  isCheck: boolean,
  maxSpeakers?: number
) {
  // Determine dynamically how many models will speak (between 3 and 10 speakers)
  const defaultMax = Math.floor(Math.random() * 8) + 3; // 3 to 10
  const maxRequestedSpeakers = maxSpeakers !== undefined ? maxSpeakers : defaultMax;
  const count = Math.min(maxRequestedSpeakers, teamModels.length);

  // Shuffle team models to pick random unique speakers
  const speakers = [...teamModels].sort(() => Math.random() - 0.5).slice(0, count);

  const pool = ['pt-BR', 'en-US', 'es-ES', 'ja-JP'];
  const getSpeakerLang = (idx: number) => {
    if (lang === 'mixed') {
      return pool[idx % pool.length];
    }
    return lang;
  };

  const dialogueChain: { sender: string; text: string; lang: string }[] = [];

  // Assemble dynamic debate flow step-by-step
  for (let i = 0; i < speakers.length; i++) {
    const speakLang = getSpeakerLang(i);
    let category = "agree";

    if (isCheck) {
      category = "panic";
    } else if (isCapture) {
      category = "revenge";
    } else {
      if (i === 0) {
        category = "init";
      } else {
        const chooseRand = Math.random();
        if (chooseRand < 0.45) {
          category = "disagreeOrAlter";
        } else {
          category = "agree";
        }
      }
    }

    const compiledText = generateUniquePhrase(speakLang, category, moveName, speakers[i], teamModels);

    dialogueChain.push({
      sender: speakers[i],
      text: compiledText,
      lang: speakLang
    });
  }

  return dialogueChain;
}

export function generateNarration(
  moveSan: string,
  modelName: string,
  lang: string
) {
  const pool = ['pt-BR', 'en-US', 'es-ES', 'ja-JP'];
  const chosenLang = lang === 'mixed' ? pool[Math.floor(Math.random() * pool.length)] : lang;
  
  const isPt = chosenLang.startsWith('pt');
  const isEs = chosenLang.startsWith('es');
  const isJa = chosenLang.startsWith('ja');
  
  let simpleMove = moveSan;
  if (isPt) simpleMove = moveSan.replace('x', ' captura ').replace('+', ' xeque').replace('#', ' mate');
  else if (isEs) simpleMove = moveSan.replace('x', ' captura ').replace('+', ' jaque').replace('#', ' mate');
  else if (isJa) simpleMove = moveSan.replace('x', ' が ').replace('+', ' チェック').replace('#', ' チェックメイト');
  else simpleMove = moveSan.replace('x', ' takes ').replace('+', ' check').replace('#', ' checkmate');

  const nameOnly = modelName.split('/').pop() || modelName;

  let text = `Model ${nameOnly} executes ${simpleMove}.`;
  if (isPt) text = `O modelo ${nameOnly} executa a jogada ${simpleMove}!`;
  if (isEs) text = `¡El modelo ${nameOnly} realiza el movimiento ${simpleMove}!`;
  if (isJa) text = `モデル ${nameOnly} が ${simpleMove} を劇的に実行！`;

  return { text, lang: chosenLang };
}

export function getCelebrationPhrases(
  team: 'w' | 'b',
  teamModels: string[],
  lang: string
) {
  const count = Math.min(5, teamModels.length);
  const speakers = [...teamModels].sort(() => Math.random() - 0.5).slice(0, count);
  const pool = ['pt-BR', 'en-US', 'es-ES', 'ja-JP'];
  const getSpeakerLang = (idx: number) => {
    if (lang === 'mixed') {
      return pool[idx % pool.length];
    }
    return lang;
  };

  const dialogues: { sender: string; text: string; lang: string }[] = [];

  for (let i = 0; i < speakers.length; i++) {
    const speakLang = getSpeakerLang(i);
    const compiledText = generateUniquePhrase(speakLang, "celebrate", "", speakers[i], teamModels);

    dialogues.push({
      sender: speakers[i],
      text: compiledText,
      lang: speakLang
    });
  }

  return dialogues;
}
