$(document).ready(function () {

    handleNavbarClick();

    setTimeout(fixMDBAccessibility, 500);

    // Handle all navbar navigation buttons
    $(".navbar").on("click", "button[data-url]", function () {

        const url = $(this).attr("data-url");
        const target = $(this).attr("data-target");

        if (!url) {
            return;
        }

        if (target === "_blank") {
            window.open(url, "_blank", "noopener");
        } else {
            window.location.assign(url);
        }
    });
});


// Fix MDB accessibility
function fixMDBAccessibility() {

    $('.select-wrapper').each(function () {

        var $wrapper = $(this);
        var $select = $wrapper.find('select');
        var $input = $wrapper.find('.select-input');
        var $label = $wrapper.find('label');

        if ($select.length && $input.length) {

            var displayId = $select.attr('id') + '_display';

            $input.attr('id', displayId);

            $input.attr('name',
                $select.attr('name') + '_display');

            if ($label.length) {
                $label.attr('for', displayId);
            }
        }
    });
}


// Handle active navbar menu
function handleNavbarClick() {

    function normalizePath(path) {
        return path.toLowerCase().replace(/\/+$/, "") || "/";
    }

    const currentPath = normalizePath(window.location.pathname);

    const $navItems = $(".navbar .dropdown-item, .navbar .nav-link");

    // Remove previous active state
    $navItems.removeClass("active fw-bold")
        .removeAttr("aria-current");

    $navItems.filter("[data-url], [href]").each(function () {

        const $item = $(this);

        const url = $item.attr("data-url") ||
            $item.attr("href");

        if (!url) {
            return;
        }

        let destination;

        try {
            destination = new URL(url, window.location.href);
        } catch (error) {
            return;
        }

        if (destination.origin === window.location.origin &&
            normalizePath(destination.pathname) === currentPath) {

            $item.addClass("active fw-bold")
                .attr("aria-current", "page");

            // Highlight parent dropdown
            const $topNavItem = $item.closest(".nav-item.dropdown");

            $topNavItem.find(".nav-link.dropdown-toggle")
                .first()
                .addClass("active fw-bold");

            // Highlight parent submenu
            $item.closest(".dropdown-submenu")
                .prev(".dropdown-item")
                .addClass("active fw-bold");
        }
    });

    // Handle dropdown click
    $(".navbar .nav-link.dropdown-toggle").on("click", function () {

        $(".navbar .nav-link.dropdown-toggle")
            .removeClass("active fw-bold");

        $(this).addClass("active fw-bold");
    });
}


// Get CSRF token
function getCsrfToken() {
    return $('input[name="__RequestVerificationToken"]').val();
}


// Update hit counter
$(document).ready(function () {

    $.ajax({

        url: '/Home/UpdateHitCounter',

        type: 'GET',

        success: function (response) {

            $('#today').text('Today: ' + response.todayCount);

            $('#monthly').text('Monthly: ' + response.monthlyCount);

            $('#total').text('Total: ' + response.totalCount);
        },

        error: function () {
            console.log('Error loading hit counter');
        }
    });
});