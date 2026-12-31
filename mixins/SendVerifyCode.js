export default {
  data() {
    return {
      disabled: false,
      text: this.$t('other.get_code'),
      runCode: null
    };
  },
  methods: {
    sendCode() {
      if (this.disabled) return;
      this.disabled = true;
      let n = 60;
      this.text = this.$t('other.residue')+" " + n + "s";
      this.runCode = setInterval(() => {
        n = n - 1;
        if (n < 0) {
          clearInterval(this.runCode);
        }
        this.text = this.$t('other.residue')+" " + n + "s";
        if (this.text < this.$t('other.residue')+" " + 0 + "s") {
          this.disabled = false;
          this.text = this.$t('other.again_get');
        }
      }, 1000);
    }
  }
};
