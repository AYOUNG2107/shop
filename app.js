import { filterProducts } from "./search.js";
import { addItem, MAX_QTY, MIN_QTY, removeItem, setQuantity } from "./cart.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const searchInput = document.querySelector("#search");
const searchForm = document.querySelector("#product-search-form");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const state = { cart: [] };
const photos = {
  P01: { src: "images/mug_photo.png", alt: "파란색 머그컵" },
  P02: { src: "images/pouch_photo.png", alt: "노란색 지퍼 파우치" },
  P03: { src: "images/note_photo..png", alt: "남색 노트" },
};
const priceFormatter = new Intl.NumberFormat("ko-KR");

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("status-error", isError);
}

function renderEmptyCart() {
  const emptyMessage = document.createElement("li");
  emptyMessage.className = "cart-empty";
  emptyMessage.textContent = "장바구니가 비어 있습니다.";
  cartList.replaceChildren(emptyMessage);
  renderSummary(0);
}

function renderSummary(total) {
  const label = document.createElement("span");
  label.textContent = "총 상품 금액";
  const amount = document.createElement("strong");
  amount.textContent = `${priceFormatter.format(total)}원`;
  summary.replaceChildren(label, amount);
}

function createProductCard(product, onAddToCart) {
  const card = document.createElement("li");
  card.className = "product-card";

  const image = document.createElement("div");
  image.className = "product-image";

  const number = document.createElement("span");
  number.className = "product-number";
  number.textContent = product.id ?? "";
  image.append(number);

  const photo = photos[product.id];
  if (photo) {
    const picture = document.createElement("img");
    picture.className = "product-photo";
    picture.src = photo.src;
    picture.alt = photo.alt;
    image.append(picture);
  } else {
    const icon = document.createElement("span");
    icon.className = "product-icon";
    icon.textContent = "✳";
    icon.setAttribute("aria-hidden", "true");
    image.append(icon);
  }

  const detail = document.createElement("div");
  detail.className = "product-detail";
  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = "BARAM EVERYDAY";
  const name = document.createElement("h3");
  name.textContent = product.name ?? "";
  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${priceFormatter.format(product.price)}원`;
  const addButton = document.createElement("button");
  addButton.className = "button product-button";
  addButton.type = "button";
  addButton.textContent = `${product.name ?? ""} 담기`;
  addButton.addEventListener("click", onAddToCart);

  detail.append(category, name, price, addButton);
  card.append(image, detail);
  return card;
}

async function loadProducts() {
  setMessage("상품 데이터를 불러오는 중입니다.");
  renderEmptyCart();

  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      productList.replaceChildren();
      setMessage(`상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`, true);
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      productList.replaceChildren();
      setMessage("상품 데이터 형식이 올바르지 않습니다.", true);
      return;
    }

    const originalProducts = products.filter(
      (product) =>
        product !== null &&
        typeof product === "object" &&
        !Array.isArray(product) &&
        Number.isInteger(product.price) &&
        product.price >= 0,
    );

    if (originalProducts.length === 0) {
      productList.replaceChildren();
      setMessage("등록된 상품이 없습니다.");
      return;
    }

    const productsById = new Map(originalProducts.map((product) => [product.id, product]));

    function renderProducts(productsToRender) {
      productList.replaceChildren(
        ...productsToRender.map((product) =>
          createProductCard(product, () => update(() => addItem(state.cart, product.id))),
        ),
      );
    }

    function renderCart() {
      if (state.cart.length === 0) {
        renderEmptyCart();
        return;
      }

      cartList.replaceChildren(
        ...state.cart.map((item) => {
          const product = productsById.get(item.productId);
          const row = document.createElement("li");
          row.className = "cart-item";
          const info = document.createElement("div");
          info.className = "cart-item-info";
          const name = document.createElement("p");
          name.className = "cart-item-name";
          name.textContent = product.name;
          const description = document.createElement("span");
          description.className = "cart-item-price";
          description.textContent = `${priceFormatter.format(product.price)}원`;
          info.append(name, description);

          const quantityControls = document.createElement("div");
          quantityControls.className = "quantity-control";
          quantityControls.setAttribute("role", "group");
          quantityControls.setAttribute("aria-label", `${product.name} 수량`);
          const decreaseButton = document.createElement("button");
          decreaseButton.className = "quantity-button";
          decreaseButton.type = "button";
          decreaseButton.textContent = "−";
          decreaseButton.setAttribute("aria-label", `${product.name} 수량 줄이기`);
          decreaseButton.disabled = item.quantity <= MIN_QTY;
          decreaseButton.addEventListener("click", () => {
            update(() => setQuantity(state.cart, item.productId, item.quantity - 1));
          });
          const quantity = document.createElement("output");
          quantity.className = "cart-quantity";
          quantity.textContent = String(item.quantity);
          const increaseButton = document.createElement("button");
          increaseButton.className = "quantity-button";
          increaseButton.type = "button";
          increaseButton.textContent = "+";
          increaseButton.setAttribute("aria-label", `${product.name} 수량 늘리기`);
          increaseButton.disabled = item.quantity >= MAX_QTY;
          increaseButton.addEventListener("click", () => {
            update(() => setQuantity(state.cart, item.productId, item.quantity + 1));
          });
          quantityControls.append(decreaseButton, quantity, increaseButton);

          const removeButton = document.createElement("button");
          removeButton.className = "cart-remove";
          removeButton.type = "button";
          removeButton.textContent = "삭제";
          removeButton.setAttribute("aria-label", `${product.name} 삭제`);
          removeButton.addEventListener("click", () => {
            update(() => removeItem(state.cart, item.productId));
          });

          row.append(info, quantityControls, removeButton);
          return row;
        }),
      );
      const total = state.cart.reduce(
        (sum, item) => sum + productsById.get(item.productId).price * item.quantity,
        0,
      );
      renderSummary(total);
    }

    function update(change) {
      try {
        state.cart = change();
      } catch (error) {
        if (!(error instanceof RangeError)) {
          throw error;
        }
        setMessage(`${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`, true);
        return;
      }

      renderCart();
      setMessage("");
    }

    function applySearch() {
      const filteredProducts = filterProducts(originalProducts, searchInput.value);
      renderProducts(filteredProducts);
      setMessage(
        filteredProducts.length === 0
          ? "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요."
          : "",
      );
    }

    searchInput.addEventListener("input", applySearch);
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      applySearch();
    });

    resetButton.addEventListener("click", () => {
      searchInput.value = "";
      renderProducts(originalProducts);
      setMessage("");
    });

    renderProducts(originalProducts);
    setMessage("");
  } catch (error) {
    console.error("상품 데이터를 불러오는 중 오류가 발생했습니다.", error);
    productList.replaceChildren();
    setMessage("상품 데이터를 불러오지 못했습니다.", true);
  }
}

loadProducts();
