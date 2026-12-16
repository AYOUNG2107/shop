import { filterProducts } from "./search.js";
import { loadCart, saveCart } from "./storage.js";
import {
  addItem,
  isValidQuantity,
  MAX_QTY,
  MIN_QTY,
  removeItem,
  setQuantity,
  summarize,
  toLines,
  total,
} from "./cart.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const searchForm = document.querySelector("#product-search-form");
const resetButton = document.querySelector("#reset");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const state = { cart: [] };
let availableProducts = [];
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
  renderSummary(summarize(state.cart, availableProducts));
}

function renderSummary(amounts) {
  summary.textContent =
    `소계 ${priceFormatter.format(amounts.subtotal)}원 · 배송비 ${priceFormatter.format(amounts.shipping)}원 · 합계 ${priceFormatter.format(amounts.payable)}원`;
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
    availableProducts = originalProducts;
    const { cart: restoredCart, warning } = loadCart(localStorage, originalProducts);
    state.cart = restoredCart;

    if (originalProducts.length === 0) {
      productList.replaceChildren();
      renderEmptyCart();
      setMessage(warning || "등록된 상품이 없습니다.");
      return;
    }

    const productsById = new Map(originalProducts.map((product) => [product.id, product]));

    function renderProducts(productsToRender) {
      count.textContent = `상품 ${productsToRender.length}개`;
      productList.replaceChildren(
        ...productsToRender.map((product) =>
          createProductCard(product, () => update(() => addItem(state.cart, product.id))),
        ),
      );
    }

    function changeQuantity(productId, amount) {
      const currentItem = state.cart.find((item) => item.productId === productId);
      if (!currentItem) {
        throw new Error(`장바구니 상품을 찾을 수 없습니다: ${productId}`);
      }
      update(() => setQuantity(state.cart, productId, currentItem.quantity + amount));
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
          row.dataset.productId = item.productId;
          const info = document.createElement("div");
          info.className = "cart-item-info";
          const name = document.createElement("p");
          name.className = "cart-item-name";
          name.textContent = product.name;
          const description = document.createElement("span");
          description.className = "cart-item-price";
          info.append(name, description);

          const quantityControls = document.createElement("div");
          quantityControls.className = "quantity-control";
          quantityControls.setAttribute("role", "group");
          quantityControls.setAttribute("aria-label", `${product.name} 수량`);
          const decreaseButton = document.createElement("button");
          decreaseButton.className = "quantity-button quantity-button--decrease";
          decreaseButton.type = "button";
          decreaseButton.textContent = "−";
          decreaseButton.setAttribute("aria-label", `${product.name} 수량 줄이기`);
          decreaseButton.disabled = item.quantity <= MIN_QTY;
          decreaseButton.addEventListener("click", () => {
            changeQuantity(item.productId, -1);
          });
          const quantityInput = document.createElement("input");
          quantityInput.className = "cart-quantity-input";
          quantityInput.type = "number";
          quantityInput.min = String(MIN_QTY);
          quantityInput.max = String(MAX_QTY);
          quantityInput.step = "1";
          quantityInput.inputMode = "numeric";
          quantityInput.value = String(item.quantity);
          quantityInput.setAttribute("aria-label", `${product.name} 수량`);
          quantityInput.addEventListener("beforeinput", (event) => {
            if (event.data && /\D/.test(event.data)) {
              event.preventDefault();
            }
          });
          quantityInput.addEventListener("input", () => {
            if (quantityInput.value !== "" && Number(quantityInput.value) > MAX_QTY) {
              quantityInput.value = String(MAX_QTY);
            }
            if (quantityInput.value === "") {
              return;
            }

            const quantity = Number(quantityInput.value);
            if (!quantityInput.validity.valid || !isValidQuantity(quantity)) {
              const currentItem = state.cart.find(
                (cartItem) => cartItem.productId === item.productId,
              );
              if (currentItem) {
                quantityInput.value = String(currentItem.quantity);
              }
              return;
            }
            update(() => setQuantity(state.cart, item.productId, quantity), false);
          });
          quantityInput.addEventListener("change", () => {
            const quantity = Number(quantityInput.value);
            const currentItem = state.cart.find(
              (cartItem) => cartItem.productId === item.productId,
            );
            if (currentItem && isValidQuantity(quantity) && currentItem.quantity === quantity) {
              return;
            }

            const updated = update(() => setQuantity(state.cart, item.productId, quantity));
            if (!updated) {
              if (currentItem) {
                quantityInput.value = String(currentItem.quantity);
              }
            }
          });
          const increaseButton = document.createElement("button");
          increaseButton.className = "quantity-button quantity-button--increase";
          increaseButton.type = "button";
          increaseButton.textContent = "+";
          increaseButton.setAttribute("aria-label", `${product.name} 수량 늘리기`);
          increaseButton.disabled = item.quantity >= MAX_QTY;
          increaseButton.addEventListener("click", () => {
            changeQuantity(item.productId, 1);
          });
          quantityControls.append(decreaseButton, quantityInput, increaseButton);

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
      renderCartAmounts();
    }

    function renderCartAmounts() {
      const lines = toLines(state.cart, originalProducts);
      for (const line of lines) {
        const row = Array.from(cartList.children).find(
          (cartRow) => cartRow.dataset.productId === line.productId,
        );
        if (!row) {
          throw new Error(`장바구니 상품을 표시할 수 없습니다: ${line.productId}`);
        }

        row.querySelector(".cart-item-price").textContent =
          `${priceFormatter.format(total([line]))}원`;
        row.querySelector(".quantity-button--decrease").disabled = line.qty <= MIN_QTY;
        row.querySelector(".quantity-button--increase").disabled = line.qty >= MAX_QTY;
      }

      renderSummary(summarize(state.cart, originalProducts));
    }

    function update(change, render = true) {
      try {
        state.cart = change();
      } catch (error) {
        if (!(error instanceof RangeError)) {
          throw error;
        }
        setMessage(`${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`, true);
        return false;
      }

      saveCart(localStorage, state.cart);

      if (render) {
        renderCart();
      } else {
        renderCartAmounts();
      }
      setMessage("");
      return true;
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
    renderCart();
    setMessage(warning || "");
  } catch (error) {
    console.error("상품 데이터를 불러오는 중 오류가 발생했습니다.", error);
    productList.replaceChildren();
    setMessage("상품 데이터를 불러오지 못했습니다.", true);
  }
}

loadProducts();
