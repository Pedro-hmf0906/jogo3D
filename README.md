# Operação Aurora — O Retorno

## Sobre o projeto

Operação Aurora — O Retorno é um jogo 3D de nave espacial
em trilhos (*on-rails*), desenvolvido para a disciplina de
Computação Gráfica da Universidade Estadual do Ceará (UECE).

O projeto utiliza WebGL2 puro, JavaScript e GLSL, sem
bibliotecas gráficas de alto nível ou motores de jogos.

O jogador controla uma nave espacial que precisa atravessar
um cinturão de asteroides e retornar à nave-mãe Aurora,
administrando seus recursos e evitando obstáculos durante
a travessia.


## História

Durante uma missão de exploração em um sistema planetário
desconhecido, a nave-mãe Aurora foi surpreendida por uma
tempestade de partículas que interrompeu suas comunicações
com as pequenas naves de reconhecimento.

A Falcão-1 conseguiu atravessar a região mais instável
da tempestade, mas acabou isolada do restante da frota.

Com os sistemas de navegação parcialmente comprometidos
e uma reserva limitada de energia, você recebe um último
sinal de localização da Aurora.

Entre sua posição e a nave-mãe existe um extenso cinturão
de asteroides, formado pelos fragmentos de antigos corpos
celestes.

A única possibilidade de retorno é atravessar esse caminho
e alcançar o hangar da Aurora antes que o sinal desapareça.

Não há uma segunda rota. Apenas você, sua nave e o espaço
desconhecido.


## Demonstração

| Recurso | Acesso |
| --- | --- |
| Jogo online | [Operação Aurora — O Retorno](https://pedro-hmf0906.github.io/jogo3D/) |
| Apresentação | [Slides do projeto](https://drive.google.com/file/d/1s6qT9szyw0LwrwgMp0Htry8hC1tcR-z6/view?usp=sharing) |
| Vídeo | [Vídeo demonstrativo](https://drive.google.com/file/d/15Z7QE2ADjgmIkRzqwQem9NdmclQdYVIY/view?usp=sharing) |


## Jogabilidade

O objetivo do jogador é atravessar o cinturão de asteroides
e alcançar o hangar da nave-mãe Aurora antes de perder
todas as vidas.

O avanço pelo cenário ocorre automaticamente, enquanto
o jogador controla a movimentação horizontal e vertical
da Falcão-1.

Durante a partida, o jogador pode:

- Desviar dos asteroides.
- Destruir asteroides para acumular pontos.
- Administrar as cargas disponíveis da bateria.
- Acompanhar o progresso da travessia.
- Pausar e retomar a partida.
- Consultar as instruções do jogo.
- Ativar ou desativar a música.

### Condições de vitória e derrota

- **Vitória:** alcançar a entrada do hangar da Aurora.
- **Derrota:** perder todas as vidas antes de concluir
  a travessia.

### Sistema de pontuação

A destruição de cada asteroide concede uma quantidade
de pontos determinada pelo nível de dificuldade.

A pontuação base é de 100 pontos por asteroide, sobre
a qual é aplicado o multiplicador da dificuldade.

### Sistema de bateria

Cada disparo consome uma carga da bateria da nave.
As cargas são recuperadas automaticamente com o tempo,
de acordo com a dificuldade selecionada.


## Níveis de dificuldade

O jogo possui três níveis de dificuldade, que modificam
a duração da travessia, a velocidade de avanço, a quantidade
de obstáculos, as vidas disponíveis, a bateria e a pontuação.

| Característica | Fácil | Normal | Difícil |
| --- | ---: | ---: | ---: |
| Duração da travessia | 45 s | 60 s | 75 s |
| Velocidade de avanço | 1× | 1× | 1,4× |
| Vidas | 5 | 3 | 2 |
| Quantidade de asteroides | 55 | 90 | 100 |
| Capacidade da bateria | 4 | 3 | 3 |
| Tempo de recarga | 1,8 s | 2,5 s | 3,2 s |
| Multiplicador de pontos | 1× | 2× | 3× |
| Pontos por asteroide | 100 | 200 | 300 |


## Controles

### Durante a partida

| Tecla | Ação |
| --- | --- |
| W ou ↑ | Mover a nave para cima |
| S ou ↓ | Mover a nave para baixo |
| A ou ← | Mover a nave para a esquerda |
| D ou → | Mover a nave para a direita |
| Espaço | Disparar |
| Esc | Pausar a partida |
| N | Ativar ou desativar a música |

### Menu principal

| Tecla | Ação |
| --- | --- |
| W ou ↑ | Selecionar a opção anterior |
| S ou ↓ | Selecionar a próxima opção |
| A ou ← | Selecionar a dificuldade anterior |
| D ou → | Selecionar a próxima dificuldade |
| Enter | Confirmar a opção selecionada |
| N | Ativar ou desativar a música |

A dificuldade somente pode ser alterada quando sua opção
está selecionada.

Também é possível navegar pelas opções e alterar a
dificuldade utilizando o mouse.

### Tela de pausa

| Tecla | Ação |
| --- | --- |
| W ou ↑ | Selecionar a opção anterior |
| S ou ↓ | Selecionar a próxima opção |
| Enter | Confirmar a opção selecionada |
| Esc | Retomar a partida |
| N | Ativar ou desativar a música |

A tela de pausa permite continuar a partida, retornar
ao menu principal ou consultar as instruções.

### História e instruções

| Tecla | Ação |
| --- | --- |
| Esc ou Enter | Retornar à tela anterior |
| N | Ativar ou desativar a música |

### Vitória e derrota

| Tecla | Ação |
| --- | --- |
| R ou Enter | Reiniciar a partida |
| M | Retornar ao menu principal |
| N | Ativar ou desativar a música |


## Tecnologias utilizadas

| Tecnologia | Finalidade |
| --- | --- |
| WebGL2 | Renderização gráfica tridimensional |
| GLSL ES 3.00 | Programação dos shaders |
| JavaScript | Lógica, matemática, interação e gerenciamento do jogo |
| HTML5 | Estrutura da interface e criação do canvas |
| CSS3 | Estilização e animações da interface |
| SVG | Ícones e representação visual do teclado |
| Web Audio API | Geração procedural da trilha sonora |
| OBJ e MTL | Representação de modelos 3D e seus materiais |

O projeto não utiliza Three.js, motores gráficos,
bibliotecas externas de álgebra linear ou bibliotecas
de terceiros para leitura de modelos tridimensionais.


## Técnicas de Computação Gráfica

### Projeção perspectiva

A projeção perspectiva é implementada por meio de uma
matriz de projeção própria, considerando o campo de visão,
a proporção do canvas e os planos de recorte próximo
e distante.

Essa técnica permite representar a profundidade da cena,
fazendo com que objetos distantes aparentem possuir
dimensões menores.

### Câmera em terceira pessoa

A câmera é posicionada atrás e acima da nave, acompanhando
parcialmente sua movimentação horizontal e vertical.

A matriz de visualização é calculada por meio de uma
implementação própria da função LookAt.

O avanço pelo eixo Z é representado pelo deslocamento
relativo dos objetos do cenário, caracterizando a
movimentação de um jogo em trilhos.

### Modelo de reflexão de Phong

A iluminação da cena utiliza o modelo de reflexão de
Phong, composto por três componentes:

- Ambiente: representa a iluminação indireta básica.
- Difusa: depende da orientação da superfície em relação
  à fonte de luz.
- Especular: representa o brilho resultante da reflexão
  da luz em direção ao observador.

O cálculo da iluminação é realizado no Fragment Shader.

O sistema possui três fontes de iluminação:

- Luz direcional, representada pelo Sol.
- Holofote móvel, que acompanha a posição e a inclinação
  da nave.
- Luz pontual temporária, utilizada nos efeitos de
  explosão.

### Transformações geométricas

As transformações geométricas são realizadas por meio
de matrizes implementadas no próprio projeto.

São utilizadas operações de:

- Translação.
- Rotação.
- Escala.
- Composição de transformações.

Essas operações permitem movimentar, orientar,
dimensionar e animar os objetos tridimensionais.

Entre suas aplicações estão a movimentação da nave,
o deslocamento e a rotação dos asteroides, a rotação
dos corpos celestes e a animação dos efeitos visuais.

### Texturização procedural

As texturas dos planetas e do Sol são geradas
proceduralmente por meio de algoritmos implementados
em JavaScript.

Os dados das texturas são enviados à GPU e utilizados
pelo Fragment Shader a partir das coordenadas UV
dos vértices.

Essa abordagem permite gerar superfícies visualmente
distintas sem depender de arquivos externos de imagem
para a texturização dos corpos celestes.

### Objetos com cor sólida

Além dos objetos texturizados, o jogo possui objetos
cujas cores são definidas diretamente pelo código
ou pelos materiais dos modelos tridimensionais.

Entre os exemplos estão os asteroides e as estruturas
que compõem a nave-mãe Aurora.

Essas superfícies também recebem a iluminação
calculada pelo modelo de Phong.

### Leitor próprio de arquivos OBJ

O projeto implementa um leitor próprio de arquivos
OBJ e MTL, responsável por interpretar e processar:

- Posições dos vértices.
- Coordenadas de textura.
- Vetores normais.
- Faces dos modelos.
- Índices positivos e negativos.
- Referências aos materiais.
- Cores difusas dos materiais.

As faces são convertidas em triângulos, e os dados
resultantes são organizados em buffers para serem
utilizados pelo WebGL2.

Nenhuma biblioteca externa é utilizada para realizar
a leitura dos modelos.

### Geração procedural de geometria

O projeto possui funções próprias para a construção
de malhas tridimensionais, incluindo cubos e esferas.

Essas geometrias são utilizadas na composição de
diferentes elementos do cenário, como os corpos
celestes e a nave-mãe Aurora.

### Neblina por distância

A neblina é calculada no Fragment Shader de acordo
com a distância entre os objetos e a câmera.

Esse efeito contribui para a percepção de profundidade
e permite que objetos distantes apareçam gradualmente
durante a travessia.

### Sistema de partículas

O jogo utiliza partículas para representar efeitos
visuais relacionados aos motores da nave, às explosões
e à conclusão da missão.

As partículas possuem propriedades de posição,
velocidade e tempo de vida, atualizadas durante
a execução da partida.


## Recursos adicionais

Além das técnicas de Computação Gráfica, o projeto
possui os seguintes recursos:

- Sistema de detecção de colisões.
- Invulnerabilidade temporária após colisões.
- Sistema de vidas e pontuação.
- Pontuação flutuante.
- Sistema de bateria com recarga automática.
- Barra de progresso da missão.
- Três níveis de dificuldade.
- Animações de chegada à nave-mãe.
- Trilha sonora procedural.
- Interface de usuário personalizada.
- Menus com navegação por teclado e mouse.


## Atendimento aos requisitos da disciplina

| Requisito | Implementação | Arquivos principais |
| --- | --- | --- |
| Projeção perspectiva | Matriz de projeção própria | `math3d.js`, `renderizador.js` |
| Movimentação de câmera | Câmera em terceira pessoa | `camera.js` |
| Modelo de reflexão de Phong | Iluminação ambiente, difusa e especular | `phong.frag` |
| Fonte de luz móvel | Holofote que acompanha a nave | `jogo.js`, `renderizador.js`, `phong.frag` |
| Transformações geométricas | Translação, rotação e escala | `math3d.js`, `renderizador.js` |
| Objetos animados | Nave, asteroides, corpos celestes e partículas | `jogo.js`, `renderizador.js` |
| Objetos com textura | Planetas e Sol | `textura.js`, `phong.frag` |
| Objetos com cor sólida | Asteroides e estruturas da Aurora | `renderizador.js` |
| Carregamento de modelos OBJ | Nave e asteroides | `objLoader.js`, `main.js` |
| Leitor próprio de OBJ | Interpretação de geometria e materiais | `objLoader.js` |
| Interação com teclado e mouse | Controle da nave e navegação | `input.js`, `menu.js`, `controlePartida.js` |
| Renderização com WebGL puro | Buffers, shaders e desenho de malhas | `mesh.js`, `shader.js`, `renderizador.js` |

Toda a cena tridimensional é renderizada exclusivamente
com WebGL2.

HTML, CSS e SVG são utilizados na construção da interface
do usuário, independentemente da renderização 3D.


## Arquitetura do projeto

O projeto possui uma arquitetura modular, organizada
de acordo com as responsabilidades de cada componente.

A lógica da partida, a renderização gráfica, as operações
matemáticas, o gerenciamento dos recursos, a interface
e os controles são distribuídos em módulos independentes.

Essa organização facilita a manutenção, a reutilização
de código e a evolução do projeto.

### Estrutura de diretórios

```text
.
├── assets/
│   ├── models/
│   │   ├── meteor_detailed.mtl
│   │   ├── meteor_detailed.obj
│   │   ├── rock_crystals.mtl
│   │   ├── rock_crystals.obj
│   │   ├── rock_largeA.mtl
│   │   ├── rock_largeA.obj
│   │   ├── xwing.mtl
│   │   └── xwing.obj
│   └── ui/
│       ├── asteroide.png
│       └── falcao.png
│
├── css/
│   ├── base.css
│   ├── dificuldade.css
│   ├── estilo.css
│   ├── hud.css
│   ├── instrucoes.css
│   ├── resultado.css
│   └── telas.css
│
├── src/
│   ├── shaders/
│   │   ├── phong.frag
│   │   └── phong.vert
│   ├── camera.js
│   ├── canvas.js
│   ├── config.js
│   ├── controlePartida.js
│   ├── entidades.js
│   ├── hud.js
│   ├── input.js
│   ├── instrucoes.js
│   ├── jogo.js
│   ├── main.js
│   ├── math3d.js
│   ├── menu.js
│   ├── mesh.js
│   ├── musica.js
│   ├── objLoader.js
│   ├── painelDificuldade.js
│   ├── renderizador.js
│   ├── shader.js
│   └── textura.js
│
├── .gitignore
├── index.html
└── README.md
```

### Organização dos módulos JavaScript

| Arquivo | Responsabilidade |
| --- | --- |
| `main.js` | Inicialização dos recursos e loop principal |
| `config.js` | Constantes e configurações das dificuldades |
| `jogo.js` | Estado, regras e atualização da partida |
| `renderizador.js` | Renderização da cena tridimensional |
| `camera.js` | Posicionamento e orientação da câmera |
| `canvas.js` | Ajuste das dimensões do canvas |
| `math3d.js` | Operações matemáticas e transformações 3D |
| `mesh.js` | Construção e gerenciamento das malhas |
| `shader.js` | Carregamento e gerenciamento dos shaders |
| `objLoader.js` | Leitura de arquivos OBJ e MTL |
| `textura.js` | Geração procedural de texturas |
| `entidades.js` | Criação das entidades do jogo |
| `input.js` | Gerenciamento das teclas |
| `controlePartida.js` | Controle da pausa, áudio e atalhos |
| `menu.js` | Navegação do menu principal |
| `hud.js` | Atualização da interface durante a partida |
| `painelDificuldade.js` | Construção do painel de dificuldade |
| `instrucoes.js` | Construção do teclado ilustrativo |
| `musica.js` | Geração e gerenciamento da trilha sonora |

### Organização das folhas de estilo

| Arquivo | Responsabilidade |
| --- | --- |
| `estilo.css` | Importação das folhas de estilo |
| `base.css` | Configurações gerais e identidade visual |
| `hud.css` | Interface da partida |
| `telas.css` | Menu, pausa, história e estilos compartilhados |
| `dificuldade.css` | Seleção e painel de dificuldade |
| `instrucoes.css` | Aparência do teclado ilustrativo |
| `resultado.css` | Telas de vitória e derrota |


### Execução online

O jogo pode ser acessado diretamente pelo navegador:

[Operação Aurora — O Retorno](https://pedro-hmf0906.github.io/jogo3D/)


## Instalação e execução

### Pré-requisitos

- Navegador com suporte ao WebGL2.
- Teclado para interação com o jogo.
- Servidor HTTP local, caso o jogo seja executado
  a partir dos arquivos do repositório.

Não é necessário instalar bibliotecas gráficas,
dependências JavaScript ou realizar uma etapa de
compilação da aplicação.

Os shaders são compilados em tempo de execução
pelo WebGL2.


### Download do projeto

Clone o repositório utilizando o Git:

```bash
git clone LINK_DO_REPOSITORIO
```

Acesse a pasta do projeto:

```bash
cd NOME_DO_REPOSITORIO
```

Também é possível baixar os arquivos diretamente
pelo GitHub, utilizando a opção `Code > Download ZIP`.

### Execução com Live Server

1. Abra a pasta do projeto no Visual Studio Code.
2. Instale a extensão Live Server, caso necessário.
3. Abra o arquivo `index.html`.
4. Clique em `Go Live` ou selecione a opção
   `Open with Live Server`.
5. O jogo será aberto no navegador.

### Execução com Python

Caso possua o Python instalado, abra um terminal
na raiz do projeto e execute:

```bash
python -m http.server 8000
```

Em sistemas nos quais o Python 3 é executado pelo
comando `python3`, utilize:

```bash
python3 -m http.server 8000
```

Depois, acesse:

http://localhost:8000

Para encerrar o servidor, pressione `Ctrl + C`
no terminal.

### Observações sobre a execução

Não é recomendado abrir diretamente o arquivo
`index.html` pelo sistema de arquivos.

O projeto utiliza módulos JavaScript e a função
`fetch()` para carregar os modelos tridimensionais,
os materiais e os shaders. O servidor HTTP local
evita as restrições de carregamento associadas
ao protocolo `file://`.

O jogo foi desenvolvido para interação por teclado
e é recomendado utilizá-lo em um computador.


## Créditos e referências

### Modelos de asteroides

Os modelos de asteroides utilizados no jogo pertencem
ao pacote Space Kit 2.0, disponibilizado por Kenney
sob a licença Creative Commons Zero (CC0 1.0).

| Modelo | Utilização |
| --- | --- |
| `meteor_detailed.obj` | Meteoro |
| `rock_largeA.obj` | Asteroide rochoso |
| `rock_crystals.obj` | Asteroide com cristais |

### Modelo da nave

O modelo da nave Falcão-1 é inspirado na X-wing,
da franquia Star Wars.

Sua geometria foi produzida proceduralmente com
auxílio de inteligência artificial, a partir de
referências visuais utilizadas no desenvolvimento
do projeto.

Os arquivos `xwing.obj` e `xwing.mtl` são carregados
pelo leitor próprio de modelos tridimensionais.

O projeto possui finalidade acadêmica e não possui
vínculo oficial com os detentores dos direitos
da franquia.




## Equipe

| Integrante | GitHub |
| --- | --- |
| Adriel Angelino Pessoa | [@angelinoadriel](https://github.com/angelinoadriel) |
| Pedro Henrique Monte Ferreira | [@Pedro-hmf0906](https://github.com/Pedro-hmf0906) |
| Antonio Carlos | [@Antoniomla](https://github.com/Antoniomla) |


## Informações acadêmicas

- **Instituição:** Universidade Estadual do Ceará (UECE).
- **Curso:** Ciência da Computação.
- **Disciplina:** Computação Gráfica.
- **Trabalho:** Desenvolvimento de um Jogo 3D.
- **Professor:** Matheus Santos Araujo.
- **Ano:** 2026.
