(function () {
    "use strict";

    function initMaturityApplicationWizard() {
        const form = document.getElementById("myMaturityForm");
        const progress = document.getElementById("wizardProgress");
        const previousButton = document.getElementById("wizardPrevious");
        const nextButton = document.getElementById("wizardNext");
        const submitButton = document.getElementById("btn-save");
        const currentStepNumber = document.getElementById("currentStepNumber");
        const totalStepNumber = document.getElementById("totalStepNumber");

        if (!form || !progress || !previousButton || !nextButton || !submitButton) {
            return;
        }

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
                } else if (circle) {
                    circle.textContent = String(index + 1);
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
            if (!control || control.disabled || control.type === "hidden") {
                return false;
            }

            /*
             * Hidden custom backing inputs (ParentUnit/PresentUnit etc.)
             * are managed by the existing MaturityOnlineApplication.js.
             * Hidden file inputs are still validated because their visible
             * upload control represents the real required field.
             */
            if (control.classList.contains("d-none") && control.type !== "file") {
                return false;
            }

            return true;
        }

        function isControlValid(control) {
            if (!isUsableControl(control)) {
                return true;
            }

            if (control.tagName === "SELECT" && control.required) {
                return String(control.value || "").trim() !== "" &&
                    control.checkValidity();
            }

            if (control.type === "radio" && control.required) {
                const radios = form.querySelectorAll(
                    'input[type="radio"][name="' + control.name.replace(/"/g, '\\"') + '"]'
                );

                return Array.from(radios).some(function (radio) {
                    return radio.checked;
                });
            }

            return control.checkValidity();
        }

        function getFieldKey(control) {
            return control.name || control.id || "wizard-field";
        }

        function removeMessagesForKey(step, key) {
            step.querySelectorAll(".wizard-validation-message")
                .forEach(function (message) {
                    if (message.dataset.wizardFor === key) {
                        message.remove();
                    }
                });
        }

        function removeVisibleInvalidState(control) {
            control.classList.remove("is-invalid");

            if (control.tagName === "SELECT") {
                const inputGroup = control.closest(".input-group");
                const selectWrapper = control.closest(".select-wrapper");

                if (inputGroup) {
                    const visibleSelect = inputGroup.querySelector(".select-input");
                    if (visibleSelect) {
                        visibleSelect.classList.remove("is-invalid");
                    }
                }

                if (selectWrapper) {
                    const visibleSelect = selectWrapper.querySelector(".select-input");
                    if (visibleSelect) {
                        visibleSelect.classList.remove("is-invalid");
                    }
                }
            }

            if (control.type === "radio") {
                const radioContainer =
                    control.closest(".gender-dropdown") ||
                    control.closest(".btn-group");

                if (radioContainer) {
                    radioContainer.classList.remove("wizard-control-invalid");
                }
            }

            if (control.type === "file") {
                const fileWrapper = control.closest(".file-upload-wrapper");
                if (fileWrapper) {
                    fileWrapper.classList.remove("wizard-control-invalid");
                }
            }
        }

        function clearFieldValidation(control) {
            if (!control || !isControlValid(control)) {
                return;
            }

            const step = control.closest(".accordion-item");
            if (!step) {
                return;
            }

            const key = getFieldKey(control);

            if (control.type === "radio" && control.name) {
                form.querySelectorAll(
                    'input[type="radio"][name="' + control.name.replace(/"/g, '\\"') + '"]'
                ).forEach(removeVisibleInvalidState);
            } else {
                removeVisibleInvalidState(control);
            }

            removeMessagesForKey(step, key);
        }

        function getMessageText(control) {
            if (control.tagName === "SELECT") {
                return "Please select an item in the list.";
            }

            if (control.type === "file") {
                return "Please select a file.";
            }

            if (control.type === "radio") {
                return "Please select an option.";
            }

            if (control.validity && control.validity.valueMissing) {
                return "Please fill in this field.";
            }

            if (control.validity && control.validity.patternMismatch) {
                return "Please enter a valid value.";
            }

            if (control.validity && control.validity.tooShort) {
                return "Please enter at least " + control.minLength + " characters.";
            }

            if (control.validity && control.validity.tooLong) {
                return "Please enter no more than " + control.maxLength + " characters.";
            }

            return control.validationMessage || "Please enter a valid value.";
        }

        function addValidationMessage(step, control, messageText) {
            const key = getFieldKey(control);

            removeMessagesForKey(step, key);

            const message = document.createElement("div");
            message.className = "wizard-validation-message";
            message.dataset.wizardFor = key;
            message.textContent = messageText;

            if (control.type === "radio") {
                const radioContainer =
                    control.closest(".gender-dropdown") ||
                    control.closest(".btn-group");

                if (radioContainer) {
                    radioContainer.classList.add("wizard-control-invalid");
                    radioContainer.insertAdjacentElement("afterend", message);
                    return;
                }
            }

            if (control.type === "file") {
                const fileWrapper = control.closest(".file-upload-wrapper");
                if (fileWrapper) {
                    fileWrapper.classList.add("wizard-control-invalid");
                    fileWrapper.insertAdjacentElement("afterend", message);
                    return;
                }
            }

            const inputGroup = control.closest(".input-group");

            if (inputGroup) {
                inputGroup.insertAdjacentElement("afterend", message);
            } else {
                control.insertAdjacentElement("afterend", message);
            }
        }

        function markInvalid(control) {
            control.classList.add("is-invalid");

            if (control.tagName === "SELECT") {
                const inputGroup = control.closest(".input-group");
                const selectWrapper = control.closest(".select-wrapper");

                if (inputGroup) {
                    const visibleSelect = inputGroup.querySelector(".select-input");
                    if (visibleSelect) {
                        visibleSelect.classList.add("is-invalid");
                    }
                }

                if (selectWrapper) {
                    const visibleSelect = selectWrapper.querySelector(".select-input");
                    if (visibleSelect) {
                        visibleSelect.classList.add("is-invalid");
                    }
                }
            }

            if (control.type === "radio") {
                const radioContainer =
                    control.closest(".gender-dropdown") ||
                    control.closest(".btn-group");

                if (radioContainer) {
                    radioContainer.classList.add("wizard-control-invalid");
                }
            }

            if (control.type === "file") {
                const fileWrapper = control.closest(".file-upload-wrapper");
                if (fileWrapper) {
                    fileWrapper.classList.add("wizard-control-invalid");
                }
            }
        }

        function getControlsForStep(step) {
            return Array.from(
                step.querySelectorAll("input, select, textarea")
            ).filter(isUsableControl);
        }

        function validateCurrentStep() {
            const step = steps[currentStep];
            const controls = getControlsForStep(step);
            const processedRadioGroups = new Set();
            let firstInvalid = null;

            step.querySelectorAll(".wizard-validation-message")
                .forEach(function (message) {
                    message.remove();
                });

            step.querySelectorAll(".is-invalid")
                .forEach(function (control) {
                    control.classList.remove("is-invalid");
                });

            step.querySelectorAll(".wizard-control-invalid")
                .forEach(function (element) {
                    element.classList.remove("wizard-control-invalid");
                });

            controls.forEach(function (control) {
                if (control.type === "radio" && control.name) {
                    if (processedRadioGroups.has(control.name)) {
                        return;
                    }
                    processedRadioGroups.add(control.name);
                }

                if (!isControlValid(control)) {
                    if (!firstInvalid) {
                        firstInvalid = control;
                    }

                    markInvalid(control);
                    addValidationMessage(step, control, getMessageText(control));
                }
            });

            if (!firstInvalid) {
                step.classList.remove("wizard-section-invalid");
                return true;
            }

            step.classList.remove("wizard-section-invalid");
            void step.offsetWidth;
            step.classList.add("wizard-section-invalid");

            const target =
                firstInvalid.type === "file"
                    ? firstInvalid.closest(".file-upload-wrapper")
                    : firstInvalid.type === "radio"
                        ? (firstInvalid.closest(".gender-dropdown") || firstInvalid.closest(".btn-group"))
                        : (firstInvalid.closest(".input-group") || firstInvalid);

            if (target) {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }

            if (
                firstInvalid.tagName !== "SELECT" &&
                firstInvalid.type !== "file" &&
                firstInvalid.type !== "radio"
            ) {
                window.setTimeout(function () {
                    try {
                        firstInvalid.focus({ preventScroll: true });
                    } catch (error) {
                        firstInvalid.focus();
                    }
                }, 250);
            }

            return false;
        }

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
         * Remove each field's wizard error as soon as it becomes valid.
         */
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

        /*
         * On final submit, move to the first wizard step that still contains
         * an invalid field. Existing submit/encryption/business logic bound
         * to #btn-save is left intact.
         */
        form.addEventListener("submit", function (event) {
            for (let index = 0; index < steps.length; index += 1) {
                const invalidControl = getControlsForStep(steps[index])
                    .find(function (control) {
                        return !isControlValid(control);
                    });

                if (invalidControl) {
                    event.preventDefault();
                    showStep(index, true);

                    window.setTimeout(function () {
                        validateCurrentStep();
                    }, 100);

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
        document.addEventListener("DOMContentLoaded", initMaturityApplicationWizard);
    } else {
        initMaturityApplicationWizard();
    }
}());
