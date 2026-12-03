# Arena Galo — experiência de matchday

Uma experiência interativa de dia de jogo feita para portfólio. Explore uma arena 3D à noite, escolha lugares, compare setores e percorra uma compra de ingresso simulada.

**Demonstração:** <https://robsonmarcolino.github.io/galo-matchday-experience/>

## Executar localmente

O projeto é estático e não precisa instalar dependências. Na pasta do projeto, inicie um servidor local:

```bash
python3 -m http.server 5173 --bind 127.0.0.1
```

Abra <http://127.0.0.1:5173/> em um navegador com WebGL 2 habilitado.

## O que você pode explorar

- **Arena 3D:** escolha lugares no modelo ou na planta e veja setor, fila, cadeira e preço demonstrativo.
- **Ver por dentro:** remova visualmente uma parte da arena para explorar os níveis e acompanhe a rota entre o acesso e o lugar selecionado.
- **Pré-jogo da cadeira:** veja a arena da perspectiva do assento enquanto refletores e telões simulam a apresentação da partida.
- **Compra simulada:** compare lugares, monte um pedido e veja um ingresso digital demonstrativo com o trajeto até o assento.

## Estrutura

```text
index.html      Arena 3D e interface principal
ticketing.css   Estilos do painel de compra e dos modos da arena
ticketing.js    Seleção de lugares, pedido e confirmação simulada
```

O `index.html` parte do HTML de arena fornecido para este projeto; os modos de exploração e a compra simulada foram adicionados ao redor dessa experiência.

## Dados demonstrativos

Os preços, o pedido, a confirmação e as informações da partida são demonstrativos. A página não reserva lugares, processa pagamentos nem emite ingressos reais. O pedido existe apenas enquanto a página está aberta. A experiência não carrega dependências de terceiros.
