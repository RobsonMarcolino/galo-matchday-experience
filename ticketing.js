(() => {
  'use strict';

  const arena = document.getElementById('mrvgl');
  const find = (selector, within = arena) => within.querySelector(selector);
  const canvas = find('canvas.gl');
  const bar = find('#arena-ingressos');
  const barTitle = find('#ticket-bar-title');
  const caption = find('[data-ticket-caption]');
  const choices = find('[data-ticket-choices]');
  const seatTemplate = find('#ticket-seat-template');
  const passTemplate = find('#ticket-pass-template');
  const compare = find('[data-ticket-compare]');
  const arenaCompare = find('[data-sbs]');
  const review = find('[data-ticket-review]');
  const mapLink = find('[data-ticket-map-link]');
  const announcement = find('[data-ticket-announcement]');
  const dialog = find('.ticket-dialog');
  const title = find('#ticket-dialog-title');
  const summary = find('#ticket-dialog-summary');
  const list = find('[data-ticket-list]');
  const passes = find('[data-ticket-receipt]');
  const routeStatus = find('[data-ticket-route-status]');
  const empty = find('[data-ticket-empty]');
  const totalRow = find('[data-ticket-total-row]');
  const total = find('[data-ticket-total]');
  const returnButton = find('[data-ticket-return]');
  const checkout = find('[data-ticket-checkout]');
  const restart = find('[data-ticket-restart]');

  // Prices by the arena model’s tier, stored in centavos.
  const pricesByTier = [9500, 18000, 7000];
  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatPrice = (centavos) => currency.format(centavos / 100);
  const cart = new Map();
  const choiceButtons = new Map();
  let selectedSeats = [];
  let canCompare = false;
  let receipt = null;
  let returningToRoute = false;

  function updateBar() {
    const hasOrder = cart.size > 0 || receipt !== null;
    const showSelection = selectedSeats.length > 0 && receipt === null;
    const comparing = selectedSeats.length === 2;

    bar.hidden = !showSelection && !hasOrder;
    mapLink.hidden = bar.hidden;
    mapLink.textContent = showSelection
      ? (comparing ? 'Ver comparação de lugares' : 'Ver lugar selecionado')
      : 'Ir para seu pedido';
    choices.hidden = !showSelection;
    compare.hidden = !showSelection || !canCompare;
    review.hidden = !hasOrder;
    barTitle.textContent = showSelection ? (comparing ? 'Comparar lugares' : 'Seu lugar') : 'Seu pedido';
    caption.textContent = receipt ? 'Compra simulada concluída' : 'Compra simulada';

    for (const seat of selectedSeats) {
      const button = choiceButtons.get(seat.id);
      const isInCart = cart.has(seat.id);
      const action = isInCart ? 'Já está no pedido' : 'Adicionar ao pedido';
      button.textContent = action;
      button.setAttribute('aria-disabled', String(isInCart));
      button.setAttribute('aria-label', `${action}: ${seat.label}`);
    }

    if (hasOrder) {
      review.textContent = receipt ? 'Ver confirmação' : `Ver pedido (${cart.size})`;
    }
  }

  function fillSeatDetails(card, seat) {
    const onPlatform = seat.row === null;
    const numberedChair = seat.kind === 'Cadeira' || seat.kind === 'Cadeira de acompanhante';
    const kind = find('[data-ticket-kind]', card);
    kind.hidden = seat.kind === 'Cadeira';
    kind.textContent = seat.kind;
    find('[data-ticket-sector]', card).textContent = seat.section;
    find('[data-ticket-row-label]', card).textContent = onPlatform ? 'Local' : 'Fila';
    find('[data-ticket-row]', card).textContent = onPlatform ? 'Plataforma acessível' : seat.row;
    find('[data-ticket-number-label]', card).textContent = numberedChair ? 'Cadeira' : 'Lugar';
    find('[data-ticket-number]', card).textContent = seat.number;
    find('[data-ticket-price]', card).textContent = formatPrice(seat.price);
  }

  function addSeatToCart(seat) {
    if (receipt || cart.has(seat.id)) return;

    cart.set(seat.id, seat);
    updateBar();
    announcement.textContent = `Lugar adicionado ao pedido. ${seat.label}.`;
  }

  function renderChoices() {
    const comparing = selectedSeats.length === 2;
    choices.toggleAttribute('data-comparison', comparing);
    choiceButtons.clear();

    const cards = selectedSeats.map((seat, index) => {
      const card = seatTemplate.content.firstElementChild.cloneNode(true);
      const heading = find('[data-ticket-seat-heading]', card);
      heading.textContent = comparing ? `Lugar ${index + 1} · ${seat.area}` : seat.area;
      if (comparing) card.dataset.view = String(index + 1);
      fillSeatDetails(card, seat);

      const button = find('[data-ticket-add]', card);
      choiceButtons.set(seat.id, button);
      button.addEventListener('click', () => addSeatToCart(seat));
      return card;
    });

    choices.replaceChildren(...cards);
  }

  function createOrderItem(seat) {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = seat.label;
    const value = document.createElement('strong');
    value.className = 'ticket-price';
    value.textContent = formatPrice(seat.price);
    item.append(label, value);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'ticket-button ticket-remove';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', `Remover ${seat.label} do pedido`);
    remove.addEventListener('click', () => {
      cart.delete(seat.id);
      updateBar();
      updateOrder();
      const nextAction = list.querySelector('.ticket-remove') || returnButton;
      nextAction.focus();
    });
    item.append(remove);

    return item;
  }

  function createPass(seat) {
    const pass = passTemplate.content.firstElementChild.cloneNode(true);
    fillSeatDetails(pass, seat);
    const route = find('[data-ticket-route]', pass);
    route.setAttribute('aria-label', `Ver trajeto até meu lugar: ${seat.label}`);
    route.addEventListener('click', () => {
      arena.dispatchEvent(new CustomEvent('arena:ticket-route', { detail: seat.id }));
    });
    return pass;
  }

  function updateOrder() {
    const confirmed = receipt !== null;
    const items = confirmed ? receipt : [...cart.values()];
    const hasItems = items.length > 0;
    title.textContent = confirmed ? 'Compra simulada concluída' : 'Seu pedido';
    summary.textContent = confirmed
      ? 'Seus ingressos demonstrativos estão prontos. Nenhum valor foi cobrado.'
      : 'Confira os lugares. Os valores são demonstrativos.';
    list.replaceChildren(...(confirmed ? [] : items.map(createOrderItem)));
    passes.replaceChildren(...(confirmed ? items.map(createPass) : []));
    list.hidden = confirmed || !hasItems;
    passes.hidden = !confirmed;
    empty.hidden = hasItems;
    totalRow.hidden = !hasItems;
    total.textContent = formatPrice(items.reduce((sum, seat) => sum + seat.price, 0));
    checkout.hidden = confirmed || !hasItems;
    restart.hidden = !confirmed;
    returnButton.textContent = confirmed ? 'Voltar à arena' : 'Continuar escolhendo';
    routeStatus.textContent = '';
  }

  arena.addEventListener('arena:ticket-selection', ({ detail }) => {
    const sameSeats = detail.seats.length === selectedSeats.length
      && detail.seats.every((seat, index) => seat.id === selectedSeats[index].id);
    if (sameSeats && detail.canCompare === canCompare) return;

    canCompare = detail.canCompare;
    if (!sameSeats) {
      selectedSeats = detail.seats.map(seat => ({ ...seat, price: pricesByTier[seat.tier] }));
      renderChoices();
    }
    updateBar();
  });

  compare.addEventListener('click', () => {
    arenaCompare.click();
    if (compare.hidden) bar.focus({ preventScroll: true });
  });

  arena.addEventListener('arena:ticket-route-result', ({ detail: error }) => {
    if (error) {
      routeStatus.textContent = error;
      return;
    }
    returningToRoute = true;
    dialog.close();
  });

  review.addEventListener('click', () => {
    updateOrder();
    dialog.showModal();
    title.focus();
  });

  checkout.addEventListener('click', () => {
    if (receipt || cart.size === 0) return;

    receipt = [...cart.values()];
    cart.clear();
    updateBar();
    updateOrder();
    title.focus();
  });

  restart.addEventListener('click', () => {
    receipt = null;
    announcement.textContent = '';
    updateBar();
    dialog.close();
  });

  dialog.addEventListener('close', () => {
    if (returningToRoute) {
      returningToRoute = false;
      canvas.focus({ preventScroll: true });
      canvas.scrollIntoView({ block: 'start' });
    } else if (!review.hidden) {
      review.focus();
    } else if (!choices.hidden) {
      choiceButtons.values().next().value.focus();
    } else {
      canvas.focus({ preventScroll: true });
    }
  });
})();
