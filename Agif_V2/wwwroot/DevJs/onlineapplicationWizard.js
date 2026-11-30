(function () {
    "use strict";

    function initApplicationWizard() {
        const form = document.getElementById("myForm");
        const progress = document.getElementById("wizardProgress");
        const previousButton = document.getElementById("wizardPrevious");
        const nextButton = document.getElementById("wizardNext");
        const submitButton = document.getElementById("btn-save");
        const currentStepNumber = document.getElementById("currentStepNumber");
        const totalStepNumber = document.getElementById("totalStepNumber");

        if (!form || !progress || !previousButton || !nextButton || !submitButton) {
            return;
        }

        /*
         * The Razor page already renders only one loan-specific section
         * (HBA, Car/Two Wheeler or PCA). Therefore all direct accordion
         * items inside the form can safely become wizard steps.
         */
        const steps = Array.from(form.children).filter(function (element) {
            return element.classList && element.classList.contains("accordion-item");
        });

        if (!steps.length) {
            return;
        }

        let currentStep = 0;

        function getStepTitle(step, index) {
            const title = step.querySelector(".accordion-header strong");
            return title && title.textContent.trim()
                ? title.textContent.trim()
                : "Step " + (index + 1);
        }

        function prepareAccordionForWizard() {
            steps.forEach(function (step) {
                const collapse = step.querySelector(".accordion-collapse");
                const accordionButton = step.querySelector(".accordion-button");

                if (collapse) {
                    collapse.classList.add("show");
                }

                if (accordionButton) {
                    accordionButton.removeAttribute("data-bs-toggle");
                    accordionButton.removeAttribute("data-bs-target");
                    accordionButton.setAttribute("aria-expanded", "true");
                    accordionButton.setAttribute("tabindex", "-1");
                }
            });
        }

        function createProgress() {
            progress.innerHTML = "";

            steps.forEach(function (step, index) {
                const progressItem = document.createElement("div");
                const circle = document.createElement("span");
                const label = document.createElement("span");

                progressItem.className = "wizard-progress-item";
                progressItem.dataset.stepIndex = String(index);

                circle.className = "step-circle";
                circle.textContent = String(index + 1);

                label.className = "step-label";
                label.textContent = getStepTitle(step, index);

                progressItem.appendChild(circle);
                progressItem.appendChild(label);
                progress.appendChild(progressItem);
            });
        }

        function updateProgress() {
            const items = progress.querySelectorAll(".wizard-progress-item");

            items.forEach(function (item, index) {
                const circle = item.querySelector(".step-circle");

                item.classList.remove("active", "completed");

                if (index < currentStep) {
                    item.classList.add("completed");
                    if (circle) {
                        circle.textContent = "✓";
                    }
                } else {
                    if (circle) {
                        circle.textContent = String(index + 1);
                    }
                }

                if (index === currentStep) {
                    item.classList.add("active");
                }
            });
        }

        function updateNavigation() {
            const isFirst = currentStep === 0;
            const isLast = currentStep === steps.length - 1;

            previousButton.classList.toggle("invisible", isFirst);
            previousButton.disabled = isFirst;

            nextButton.classList.toggle("d-none", isLast);
            submitButton.classList.toggle("d-none", !isLast);

            if (currentStepNumber) {
                currentStepNumber.textContent = String(currentStep + 1);
            }

            if (totalStepNumber) {
                totalStepNumber.textContent = String(steps.length);
            }
        }

        function scrollToStep() {
            const pageTitle = document.querySelector(".pagetitletwo");
            const top = pageTitle
                ? pageTitle.getBoundingClientRect().top + window.scrollY - 8
                : 0;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: "smooth"
            });
        }

        function showStep(index, shouldScroll) {
            if (index < 0 || index >= steps.length) {
                return;
            }

            currentStep = index;

            steps.forEach(function (step, stepIndex) {
                const active = stepIndex === currentStep;

                step.classList.toggle("wizard-active", active);
                step.setAttribute("aria-hidden", active ? "false" : "true");
            });

            updateProgress();
            updateNavigation();

            if (shouldScroll) {
                scrollToStep();
            }
        }

        function isUsableControl(control) {
            if (!control || control.disabled) {
                return false;
            }

            if (control.type === "hidden") {
                return false;
            }

            if (control.classList.contains("d-none")) {
                return false;
            }

            return true;
        }

        //function validateCurrentStep() {
        //    const step = steps[currentStep];
        //    const controls = Array.from(
        //        step.querySelectorAll("input, select, textarea")
        //    ).filter(isUsableControl);

        //    let firstInvalid = null;

        //    controls.forEach(function (control) {
        //        if (!control.checkValidity()) {
        //            control.classList.add("is-invalid");

        //            if (!firstInvalid) {
        //                firstInvalid = control;
        //            }
        //        } else {
        //            control.classList.remove("is-invalid");
        //        }
        //    });

        //    if (!firstInvalid) {
        //        step.classList.remove("wizard-section-invalid");
        //        return true;
        //    }

        //    step.classList.remove("wizard-section-invalid");
        //    void step.offsetWidth;
        //    step.classList.add("wizard-section-invalid");

        //    firstInvalid.scrollIntoView({
        //        behavior: "smooth",
        //        block: "center"
        //    });

        //    try {
        //        firstInvalid.focus({ preventScroll: true });
        //    } catch (error) {
        //        firstInvalid.focus();
        //    }

        //    firstInvalid.reportValidity();
        //    return false;
        //}

        //function validateCurrentStep() {

        //    const step = steps[currentStep];

        //    const controls = Array.from(
        //        step.querySelectorAll(
        //            "input, select, textarea"
        //        )
        //    ).filter(function (control) {

        //        return !control.disabled &&
        //            control.type !== "hidden";
        //    });


        //    let firstInvalid = null;


        //    controls.forEach(function (control) {

        //        // Remove previous validation style
        //        control.classList.remove("is-invalid");

        //        /*
        //         * Also remove invalid class from
        //         * MDB/custom select visible element
        //         */
        //        if (control.tagName === "SELECT") {

        //            const parent =
        //                control.closest(".input-group");

        //            if (parent) {

        //                const visibleSelect =
        //                    parent.querySelector(
        //                        ".select-input, .form-select"
        //                    );

        //                if (visibleSelect) {
        //                    visibleSelect.classList.remove(
        //                        "is-invalid"
        //                    );
        //                }
        //            }
        //        }


        //        if (!control.checkValidity()) {

        //            if (!firstInvalid) {
        //                firstInvalid = control;
        //            }

        //            control.classList.add(
        //                "is-invalid"
        //            );


        //            /*
        //             * Custom/MDB dropdown
        //             */
        //            if (control.tagName === "SELECT") {

        //                const parent =
        //                    control.closest(".input-group");

        //                if (parent) {

        //                    const visibleSelect =
        //                        parent.querySelector(
        //                            ".select-input, .form-select"
        //                        );

        //                    if (visibleSelect) {
        //                        visibleSelect.classList.add(
        //                            "is-invalid"
        //                        );
        //                    }
        //                }
        //            }
        //        }

        //    });


        //    if (firstInvalid) {

        //        /*
        //         * IMPORTANT:
        //         *
        //         * reportValidity() gives browser's
        //         * original messages:
        //         *
        //         * INPUT:
        //         * Please fill in this field.
        //         *
        //         * SELECT:
        //         * Please select an item in the list.
        //         */
        //        firstInvalid.reportValidity();

        //        /*
        //         * Scroll field into view
        //         */
        //        firstInvalid.scrollIntoView({
        //            behavior: "smooth",
        //            block: "center"
        //        });

        //        return false;
        //    }


        //    return true;
        //}

        function validateCurrentStep() {

            const step = steps[currentStep];

            const controls = Array.from(
                step.querySelectorAll("input, select, textarea")
            ).filter(function (control) {

                return !control.disabled &&
                    control.type !== "hidden";

            });

            let firstInvalid = null;


            /*
             * Remove old errors first
             */
            step.querySelectorAll(".wizard-validation-message")
                .forEach(function (message) {
                    message.remove();
                });

            controls.forEach(function (control) {

                control.classList.remove("is-invalid");

                /*
                 * Remove red border from MDB visible select
                 */
                if (control.tagName === "SELECT") {

                    const wrapper = control.closest(".input-group");

                    if (wrapper) {

                        const visibleSelect =
                            wrapper.querySelector(".select-input");

                        if (visibleSelect) {
                            visibleSelect.classList.remove("is-invalid");
                        }
                    }
                }


                /*
                 * Check validity
                 */
                if (!control.checkValidity()) {

                    if (!firstInvalid) {
                        firstInvalid = control;
                    }

                    control.classList.add("is-invalid");


                    let messageText = "";

                    /*
                     * SELECT
                     */
                    if (control.tagName === "SELECT") {

                        messageText =
                            "Please select an item in the list.";

                        /*
                         * MDB generates another visible input
                         */
                        const wrapper =
                            control.closest(".input-group");

                        if (wrapper) {

                            const visibleSelect =
                                wrapper.querySelector(".select-input");

                            if (visibleSelect) {
                                visibleSelect.classList.add("is-invalid");
                            }
                        }

                    }

                    /*
                     * INPUT / TEXTAREA
                     */
                    else {

                        if (control.validity.valueMissing) {

                            messageText =
                                "Please fill in this field.";

                        }
                        else if (control.validity.patternMismatch) {

                            messageText =
                                "Please enter a valid value.";

                        }
                        else if (control.validity.tooShort) {

                            messageText =
                                "Please enter at least " +
                                control.minLength +
                                " characters.";

                        }
                        else if (control.validity.tooLong) {

                            messageText =
                                "Please enter no more than " +
                                control.maxLength +
                                " characters.";

                        }
                        else {

                            messageText =
                                control.validationMessage ||
                                "Please enter a valid value.";
                        }
                    }


                    /*
                     * Create error message
                     */
                    const message =
                        document.createElement("div");

                    message.className =
                        "wizard-validation-message";

                    message.textContent =
                        messageText;


                    /*
                     * Put error below complete input group
                     */
                    const inputGroup =
                        control.closest(".input-group");

                    if (inputGroup) {

                        inputGroup.insertAdjacentElement(
                            "afterend",
                            message
                        );

                    } else {

                        control.insertAdjacentElement(
                            "afterend",
                            message
                        );
                    }

                }

            });


            /*
             * Stop Next and move to first error
             */
            if (firstInvalid) {

                const target =
                    firstInvalid.closest(".input-group") ||
                    firstInvalid;

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

                /*
                 * For normal input focus it
                 */
                if (firstInvalid.tagName !== "SELECT") {

                    setTimeout(function () {
                        firstInvalid.focus();
                    }, 300);

                }

                return false;
            }


            return true;
        }


        // ==========================================
        // ADD NEW CODE FROM HERE
        // ==========================================

        function clearFieldValidation(control) {

            if (!control || !control.checkValidity()) {
                return;
            }

            control.classList.remove("is-invalid");

            if (control.tagName === "SELECT") {

                const inputGroup =
                    control.closest(".input-group");

                if (inputGroup) {

                    const visibleSelect =
                        inputGroup.querySelector(".select-input");

                    if (visibleSelect) {
                        visibleSelect.classList.remove("is-invalid");
                    }
                }

                const selectWrapper =
                    control.closest(".select-wrapper");

                if (selectWrapper) {

                    const visibleSelect =
                        selectWrapper.querySelector(".select-input");

                    if (visibleSelect) {
                        visibleSelect.classList.remove("is-invalid");
                    }
                }
            }


            const inputGroup =
                control.closest(".input-group");

            if (inputGroup) {

                const message =
                    inputGroup.nextElementSibling;

                if (
                    message &&
                    message.classList.contains(
                        "wizard-validation-message"
                    )
                ) {
                    message.remove();
                }

            } else {

                const message =
                    control.nextElementSibling;

                if (
                    message &&
                    message.classList.contains(
                        "wizard-validation-message"
                    )
                ) {
                    message.remove();
                }
            }
        }


        form.addEventListener("input", function (event) {

            const control = event.target;

            if (
                control.matches &&
                control.matches("input, textarea")
            ) {
                clearFieldValidation(control);
            }

        });


        form.addEventListener("change", function (event) {

            const control = event.target;

            if (
                control.matches &&
                control.matches("input, select, textarea")
            ) {
                clearFieldValidation(control);
            }

        });

        // ==========================================
        // NEW CODE ENDS HERE
        // ==========================================



        function findServerErrorStep() {
            const serverError = form.querySelector(
                ".field-validation-error, .input-validation-error"
            );

            if (!serverError) {
                return -1;
            }

            return steps.findIndex(function (step) {
                return step.contains(serverError);
            });
        }

        nextButton.addEventListener("click", function () {
            if (!validateCurrentStep()) {
                return;
            }

            if (currentStep < steps.length - 1) {
                showStep(currentStep + 1, true);
            }
        });

        previousButton.addEventListener("click", function () {
            if (currentStep > 0) {
                showStep(currentStep - 1, true);
            }
        });

        /*
         * Capture final submission only to move the user to a section that
         * still contains a native HTML validation error. Existing project
         * submit/encryption/business logic attached to #btn-save remains intact.
         */
        form.addEventListener("submit", function (event) {
            for (let index = 0; index < steps.length; index += 1) {
                const invalidControl = Array.from(
                    steps[index].querySelectorAll("input, select, textarea")
                ).filter(isUsableControl).find(function (control) {
                    return !control.checkValidity();
                });

                if (invalidControl) {
                    event.preventDefault();
                    showStep(index, true);

                    window.setTimeout(function () {
                        invalidControl.classList.add("is-invalid");
                        invalidControl.focus();
                        invalidControl.reportValidity();
                    }, 150);

                    return;
                }
            }
        }, true);

        prepareAccordionForWizard();
        createProgress();

        const serverErrorStep = findServerErrorStep();
        showStep(serverErrorStep >= 0 ? serverErrorStep : 0, false);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initApplicationWizard);
    } else {
        initApplicationWizard();
    }
}());
