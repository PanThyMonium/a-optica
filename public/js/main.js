$(document).ready(function () {

    $(".nice-select").niceSelect();

    const heroMainSlider = new Swiper('.hero-main-slider', {
        slidesPerView: 1,
        loop: true,
        pagination: {
            el: ".hero-main-pagination",
            clickable: true,
        },
    });

    const servicesSlider = new Swiper('.services-slider', {
        slidesPerView: 1,
        loop: true,
        pagination: {
            el: ".services-pagination",
            clickable: true,
        },
        uniqueNavElements: false,
    });

    const productPhotoSliderThumbs = new Swiper(".product-photo-slider-thumbs", {
        spaceBetween: 12,
        slidesPerView: "auto",
        watchSlidesProgress: true,
        direction: 'vertical',
        mousewheel: true,
    });

    const productPhotoSlider = new Swiper(".product-photo-slider", {
        spaceBetween: 10,
        slidesPerView: 1,
        thumbs: {
            swiper: productPhotoSliderThumbs,
        },
        navigation: {
            nextEl: '.product-photo-arrow--next',
            prevEl: '.product-photo-arrow--prev',
        },
    });


    $('.product-slider').each(function () {
        new Swiper(this, {
            slidesPerView: 1,
            pagination: {
                el: $(this).find(".product-pagination")[0],
                clickable: true,
            },
            breakpoints: {
                720: {
                    slidesPerView: 2,
                },
                1220: {
                    slidesPerView: 4,
                },
            },
        });
    });



    $(document).on('click', '.mobile-menu-nav__item-header, .nav__item-header', function () {
        $(this).parent().toggleClass("active");
    });


    $(document).on('click', '.mobile-menu-toggler', function () {
        $(".mobile-menu").toggleClass("active");
        $("body").toggleClass("no-scroll");
    });

    $(document).on('click', '.mobile-menu-header__close', function () {
        $(".mobile-menu").removeClass("active");
        $("body").removeClass("no-scroll");
    });


    const minVal = 1;

    $(".quantity").each(function () {
        let $container = $(this);
        let $input = $container.find(".quantity__input");

        function normalize() {
            let value = parseInt($input.val(), 10) || minVal;
            if (value < minVal) value = minVal;
            $input.val(value); // прибере всі leading zeros
        }

        // кнопка +
        $container.find(".quantity__button--plus").on("click", function () {
            normalize();
            let value = parseInt($input.val(), 10);
            $input.val(value + 1);
        });

        // кнопка -
        $container.find(".quantity__button--minus").on("click", function () {
            normalize();
            let value = parseInt($input.val(), 10);
            $input.val(Math.max(value - 1, minVal));
        });

        // ручний ввід — чистимо все зайве + одразу прибираємо нулі
        $input.on("input", function () {
            this.value = this.value.replace(/\D/g, "");
            if (this.value !== "") {
                this.value = String(parseInt(this.value, 10));
            }
            if (this.value === "" || parseInt(this.value, 10) < minVal) {
                this.value = minVal;
            }
        });
    });

    $(".product-tabs__item").on("click", function () {
        let $this = $(this);
        let index = $this.index();

        $(".product-tabs__item").removeClass("active");
        $(".product-blocks__item").removeClass("active");

        $this.addClass("active");
        $(".product-blocks__item").eq(index).addClass("active");
    });



    $(document).on('click', '.filter-toggle', function () {
        $('.filter').addClass('active');
        $('body').addClass('no-scroll');
        $('.close-bg').addClass('active');
    });

    $(document).on('click', '.close-bg', function () {
        $('.filter').removeClass('active');
        $('body').removeClass('no-scroll');
        $('.close-bg').removeClass('active');
    });


    $(".modal-close").click(function () {
        $(".modal-wrap").removeClass("active");
        $('body').removeClass('modal-open');
    });

    $(".modal-contacts-open").click(function () {
        $('body').addClass('modal-open');
        $("#modal-contacts").addClass("active");
    });

    $('.input__icon--password').on('click', function () {
        const $icon = $(this);
        const $wrapper = $icon.closest('.input');
        const $input = $wrapper.find('.input__item');

        if ($input.attr('type') === 'password') {
            $input.attr('type', 'text');
            $wrapper.addClass('input--show-password');
        } else {
            $input.attr('type', 'password');
            $wrapper.removeClass('input--show-password');
        }
    });

    $(".modal-contacts-open").click(function () {
        $('body').addClass('modal-open');
        $("#modal-contacts").addClass("active");
    });


    $(".modal-contacts-open").click(function () {
        $('body').addClass('modal-open');
        $("#modal-contacts").addClass("active");
    });

    $(".order-history-item__more").on("click", function () {
        $(this).closest(".order-history-block").toggleClass("active");
    });

    $('.promocodes-item__code').on('click', function () {
        const $wrapper = $(this);
        const code = $wrapper.find('span').text().trim();
        navigator.clipboard.writeText(code).then(() => {
            $wrapper.addClass('copied');
            setTimeout(() => $wrapper.removeClass('copied'), 1000);
        }).catch(err => {
            console.error('Не вдалося скопіювати: ', err);
        });
    });

    $(".header-actions__item--open-modal-cart").on("click", function () {
        $('body').addClass('modal-open');
        $("#modal-cart").addClass("active");
    });

    function updateFakeHeaderHeight() {
        const headerHeight = $('header').outerHeight();
        $('.fake-header').css('height', headerHeight);
    }

    updateFakeHeaderHeight();
    $(window).on('resize', updateFakeHeaderHeight);



});
