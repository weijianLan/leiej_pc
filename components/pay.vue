<template>
  <div class="login">
    <div class="payment">
      <div class="detail" id="detail" v-if="show">
        <form id="payment-form" @submit.prevent="handleSubmit">
          <div id="payment-element" ref="paymentElement">
          </div>
          <button id="submit" :disabled="loading">
            <div class="spinner" id="spinner" :class="{ hidden: !loading }"></div>
            <span id="button-text" :class="{ hidden: loading }">Pay now</span>
          </button>
          <div id="payment-message" :class="{ hidden: !messageVisible }">{{ messageText }}</div>
        </form>

        <div class="legacy-stripe-script hidden">
          // This is a public sample test API key.
          // Don’t submit any personally identifiable information in requests made with this key.
          // Sign in to see your own test API key embedded in code samples.
          const stripe = Stripe("pk_live_51Pg1LLEpMopaCGo08ziFOw9yPBMFt4Zivj0V3Sdn4mFGp6s7dOTt8yope2ENSPhxjpe2MXDWZxekpSyhWx9OiPt600wpkU0pA4");

          // The items the customer wants to buy
          const items = [{ id: "xl-tshirt" }];

          let elements;

          const currentUrl = window.location.href;
          const index = currentUrl.indexOf("?");
          const result = currentUrl.substr(index + 1,currentUrl.length);
          initialize();
          checkStatus();

          document
            .querySelector("#payment-form")
            .addEventListener("submit", handleSubmit);

          // Fetches a payment intent and captures the client secret
          async function initialize() {
            const { clientSecret } = await fetch("https://m.leiej.com/api/notice/stripecreate?"+result, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ items }),
            }).then((r) => r.json());

            elements = stripe.elements({ clientSecret });

            const paymentElementOptions = {
              layout: "tabs",
            };

            const paymentElement = elements.create("payment", paymentElementOptions);
            paymentElement.mount("#payment-element");
          }

          async function handleSubmit(e) {
            e.preventDefault();
            setLoading(true);

            const { error } = await stripe.confirmPayment({
              elements,
              confirmParams: {
                // Make sure to change this to your payment completion page   user/order_list?type=1  --
                return_url: window.location.origin + '/user/order_list?type=1',
              },
            });

            // This point will only be reached if there is an immediate error when
            // confirming the payment. Otherwise, your customer will be redirected to
            // your `return_url`. For some payment methods like iDEAL, your customer will
            // be redirected to an intermediate site first to authorize the payment, then
            // redirected to the `return_url`.
            if (error.type === "card_error" || error.type === "validation_error") {
              showMessage(error.message);
            } else {
              showMessage("An unexpected error occurred.");
            }

            setLoading(false);
          }

          // Fetches the payment intent status after payment submission
          async function checkStatus() {
            const clientSecret = new URLSearchParams(window.location.search).get(
              "payment_intent_client_secret"
            );

            if (!clientSecret) {
              return;
            }

            const { paymentIntent } = await stripe.retrievePaymentIntent(clientSecret);

            switch (paymentIntent.status) {
              case "succeeded":
                showMessage("Payment succeeded!");
                break;
              case "processing":
                showMessage("Your payment is processing.");
                break;
              case "requires_payment_method":
                showMessage("Your payment was not successful, please try again.");
                break;
              default:
                showMessage("Something went wrong.");
                break;
            }
          }

          // ------- UI helpers -------

          function showMessage(messageText) {
            const messageContainer = document.querySelector("#payment-message");

            messageContainer.classList.remove("hidden");
            messageContainer.textContent = messageText;

            setTimeout(function () {
              messageContainer.classList.add("hidden");
              messageContainer.textContent = "";
            }, 4000);
          }

          // Show a spinner on payment submission
          function setLoading(isLoading) {
            if (isLoading) {
              // Disable the button and show a spinner
              document.querySelector("#submit").disabled = true;
              document.querySelector("#spinner").classList.remove("hidden");
              document.querySelector("#button-text").classList.add("hidden");
            } else {
              document.querySelector("#submit").disabled = false;
              document.querySelector("#spinner").classList.add("hidden");
              document.querySelector("#button-text").classList.remove("hidden");
            }
          }
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  export default {
    name: "visa",
    auth: "guest",
    data() {
      return {
        show: false,
        stripe: null,
        elements: null,
        loading: false,
        messageText: '',
        messageVisible: false,
        messageTimer: null,
        items: [{ id: "xl-tshirt" }]
      }
    },
    mounted() {
      setTimeout(()=> {
        this.show = true
        this.$nextTick(() => {
          this.initialize()
          this.checkStatus()
        })
      }, 100)
    },
    beforeDestroy() {
      if (this.messageTimer) {
        clearTimeout(this.messageTimer)
      }
    },
    methods: {
      loadStripeSdk() {
        if (window.Stripe) return Promise.resolve(window.Stripe)
        return new Promise((resolve, reject) => {
          const existing = document.querySelector('script[src="https://js.stripe.com/v3/"]')
          if (existing) {
            existing.addEventListener('load', () => resolve(window.Stripe), { once: true })
            existing.addEventListener('error', reject, { once: true })
            return
          }
          const script = document.createElement('script')
          script.src = 'https://js.stripe.com/v3/'
          script.onload = () => resolve(window.Stripe)
          script.onerror = reject
          document.head.appendChild(script)
        })
      },
      getReturnUrl() {
        return window.location.origin + '/user/order_list?type=1'
      },
      getCurrentQuery() {
        const index = window.location.href.indexOf("?")
        return index >= 0 ? window.location.href.substr(index + 1) : ''
      },
      async initialize() {
        if (!this.$refs.paymentElement) return
        try {
          const StripeCtor = await this.loadStripeSdk()
          this.stripe = StripeCtor("pk_live_51Pg1LLEpMopaCGo08ziFOw9yPBMFt4Zivj0V3Sdn4mFGp6s7dOTt8yope2ENSPhxjpe2MXDWZxekpSyhWx9OiPt600wpkU0pA4")
          const { clientSecret } = await fetch("https://m.leiej.com/api/notice/stripecreate?" + this.getCurrentQuery(), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: this.items }),
          }).then((r) => r.json())
          this.elements = this.stripe.elements({ clientSecret })
          const paymentElement = this.elements.create("payment", { layout: "tabs" })
          paymentElement.mount(this.$refs.paymentElement)
        } catch (error) {
          this.showMessage("Something went wrong.")
        }
      },
      async handleSubmit() {
        if (!this.stripe || !this.elements) return
        this.loading = true
        const { error } = await this.stripe.confirmPayment({
          elements: this.elements,
          confirmParams: {
            return_url: this.getReturnUrl(),
          },
        })
        if (error && (error.type === "card_error" || error.type === "validation_error")) {
          this.showMessage(error.message)
        } else {
          this.showMessage("An unexpected error occurred.")
        }
        this.loading = false
      },
      async checkStatus() {
        const clientSecret = new URLSearchParams(window.location.search).get("payment_intent_client_secret")
        if (!clientSecret) return
        try {
          const StripeCtor = await this.loadStripeSdk()
          const stripe = this.stripe || StripeCtor("pk_live_51Pg1LLEpMopaCGo08ziFOw9yPBMFt4Zivj0V3Sdn4mFGp6s7dOTt8yope2ENSPhxjpe2MXDWZxekpSyhWx9OiPt600wpkU0pA4")
          const { paymentIntent } = await stripe.retrievePaymentIntent(clientSecret)
          switch (paymentIntent.status) {
            case "succeeded":
              this.showMessage("Payment succeeded!")
              break
            case "processing":
              this.showMessage("Your payment is processing.")
              break
            case "requires_payment_method":
              this.showMessage("Your payment was not successful, please try again.")
              break
            default:
              this.showMessage("Something went wrong.")
              break
          }
        } catch (error) {
          this.showMessage("Something went wrong.")
        }
      },
      showMessage(messageText) {
        this.messageText = messageText
        this.messageVisible = true
        if (this.messageTimer) {
          clearTimeout(this.messageTimer)
        }
        this.messageTimer = setTimeout(() => {
          this.messageVisible = false
          this.messageText = ""
        }, 4000)
      }
    }
  }
</script>
<style scoped lang="scss">
  .login {
    .header {
      margin-top: 21px;
      color: #999999;

      .home {
        color: #fff;
        padding-left: 6px;
      }
    }

    .orderTip {
      padding: 55px 30px 31px 30px;
      font-size: 32px;
      color: #fff;
      width: 1200px;
      height: 159px;
      background: url("../assets/images/orderBg.png") no-repeat;
      background-size: 100% 100%;

      .times {
        font-size: 14px;
        margin-top: 12px;
      }
    }

    .detail {
      display: flex;
      justify-content: center;

      width: 100%;
      // height: 344px;
      background-color: #fff;
      padding: 31px 30px;

      .item {
        font-size: 16px;

        .order_price {
          color: #E93323;
        }

        &~.item {
          margin-top: 12px;
        }
      }
    }

    .chose_deposit {
      width: 100%;
      height: 150px;
      background-color: #fff;
      margin-top: 17px;

      .title {
        height: 57px;
        padding: 0 30px;
        border-bottom: 1px dotted #CECECE;
        line-height: 57px;
        font-size: 18px;
      }
    }

    .payType {
      width: 100%;
      // height: 387px;
      background-color: #fff;
      margin-top: 17px;

      .title {
        height: 57px;
        padding: 0 30px;
        border-bottom: 1px dotted #CECECE;
        line-height: 57px;
        font-size: 18px;
      }

      .type {
        padding: 22px 50px 55px 30px;

        .item {
          // width: 210px;
          padding: 0 30px;
          height: 86px;
          border: 1px solid #D4D4D4;
          position: relative;
          cursor: pointer;

          .icon_img {
            width: 40px;
            height: 40px;
            display: inline;
            margin-right: 10px;
          }

          &~.item {
            margin-left: 20px;
          }

          &.on {
            border-color: #E93323;
          }

          .iconfont {
            color: #09BB07;
            font-size: 29px;
            margin-right: 11px;

            &.icon-yue {
              font-size: 32px;
              color: #FE9C01;
            }

            &.icon-zhifubao {
              font-size: 36px;
              color: #00AAEA;
            }
          }

          .icon-xuanzhong4 {
            position: absolute;
            right: -4px;
            bottom: -6px;
            margin: 0 !important;
          }

          .name {
            font-size: 16px;
            color: #4E4E4E;
          }

          .yue {
            font-size: 14px;
            color: #969696;
            margin-top: 6px;
          }
        }
      }

      .goPay {
        margin: 80px 50px 0 0;

        .bnt,
        .button {
          width: 240px;
          height: 46px;
          font-size: 16px;
          color: #fff;
          border-radius: 4px;
          text-align: center;
          //line-height: 46px;
          cursor: pointer;
        }

        .button {
          outline: none;
          border: none;
          background-color: #E93323;

          &:disabled {
            border-color: #fab6b6;
            background-color: #fab6b6;
          }
        }
      }
    }
  }

  ::v-deep  .el-dialog {
    width: 1000px;
  }

  .wrapper {
    background-color: #fff;

    .title {
      margin-bottom: 51px;
      font-size: 20px;

      .amount {
        font-size: 14px;
        color: #969696;

        .num {
          font-size: 22px;
          font-weight: bold;
        }
      }
    }

    .wx {
      width: 310px;

      .pictrue {
        width: 100%;
        height: 310px;
        border: 1px solid #ccc;
        position: relative;

        &>img {
          width: 100%;
          height: 100%;
        }

        .fail-code {
          position: absolute;
          top: 0;
          left: 0;
          bottom: 0;
          right: 0;
          background-color: rgba(0, 0, 0, 0.9);
          display: flex;
          align-items: center;
          cursor: pointer;

          .fail-code-info {
            text-align: center;
            width: 100%;
            color: #fff;

            &>img {
              display: inline-block;
              width: 50px;
              height: 50px;
            }

            &>div {
              margin-top: 10px;
            }
          }
        }
      }

      .text {
        width: 100%;
        height: 72px;
        background-color: #EB5E4A;
        color: #fff;
        font-size: 14px;
        margin-top: 16px;

        .iconfont {
          font-size: 50px;
          margin-right: 30px;
        }

        .tip {
          margin-top: 4px;
        }
      }
    }

    .phone {
      margin-left: 144px;
      width: 262px;
      height: 399px;

      img {
        width: 100%;
        height: 100%;
      }
    }

    .selectPay {
      font-size: 16px;
      color: #236FE9;
      margin-top: 68px;
      cursor: pointer;

      .iconfont {
        margin-right: 16px;
        font-size: 15px;
      }
    }
  }

  /* Variables */
  * {
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    display: flex;
    justify-content: center;
    align-content: center;
    height: 100vh;
    width: 100vw;
  }

  form {
    width: 30vw;
    min-width: 500px;
    align-self: center;
    box-shadow: 0px 0px 0px 0.5px rgba(50, 50, 93, 0.1),
      0px 2px 5px 0px rgba(50, 50, 93, 0.1), 0px 1px 1.5px 0px rgba(0, 0, 0, 0.07);
    border-radius: 7px;
    padding: 40px;
  }

  .hidden {
    display: none;
  }

  #payment-message {
    color: rgb(105, 115, 134);
    font-size: 16px;
    line-height: 20px;
    padding-top: 12px;
    text-align: center;
  }

  #payment-element {
    margin-bottom: 24px;
  }

  /* Buttons and links */
  button {
    background: #5469d4;
    font-family: Arial, sans-serif;
    color: #ffffff;
    border-radius: 4px;
    border: 0;
    padding: 12px 16px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    display: block;
    transition: all 0.2s ease;
    box-shadow: 0px 4px 5.5px 0px rgba(0, 0, 0, 0.07);
    width: 100%;
  }

  button:hover {
    filter: contrast(115%);
  }

  button:disabled {
    opacity: 0.5;
    cursor: default;
  }

  /* spinner/processing state, errors */
  .spinner,
  .spinner:before,
  .spinner:after {
    border-radius: 50%;
  }

  .spinner {
    color: #ffffff;
    font-size: 22px;
    text-indent: -99999px;
    margin: 0px auto;
    position: relative;
    width: 20px;
    height: 20px;
    box-shadow: inset 0 0 0 2px;
    -webkit-transform: translateZ(0);
    -ms-transform: translateZ(0);
    transform: translateZ(0);
  }

  .spinner:before,
  .spinner:after {
    position: absolute;
    content: "";
  }

  .spinner:before {
    width: 10.4px;
    height: 20.4px;
    background: #5469d4;
    border-radius: 20.4px 0 0 20.4px;
    top: -0.2px;
    left: -0.2px;
    -webkit-transform-origin: 10.4px 10.2px;
    transform-origin: 10.4px 10.2px;
    -webkit-animation: loading 2s infinite ease 1.5s;
    animation: loading 2s infinite ease 1.5s;
  }

  .spinner:after {
    width: 10.4px;
    height: 10.2px;
    background: #5469d4;
    border-radius: 0 10.2px 10.2px 0;
    top: -0.1px;
    left: 10.2px;
    -webkit-transform-origin: 0px 10.2px;
    transform-origin: 0px 10.2px;
    -webkit-animation: loading 2s infinite ease;
    animation: loading 2s infinite ease;
  }

  @-webkit-keyframes loading {
    0% {
      -webkit-transform: rotate(0deg);
      transform: rotate(0deg);
    }

    100% {
      -webkit-transform: rotate(360deg);
      transform: rotate(360deg);
    }
  }

  @keyframes loading {
    0% {
      -webkit-transform: rotate(0deg);
      transform: rotate(0deg);
    }

    100% {
      -webkit-transform: rotate(360deg);
      transform: rotate(360deg);
    }
  }

  @media only screen and (max-width: 600px) {
    form {
      width: 80vw;
      min-width: initial;
    }
  }
</style>
