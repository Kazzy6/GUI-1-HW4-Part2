// Wait for DOM to be fully loaded
$(document).ready(function () {
    // Tab counter for unique IDs
    let tabCounter = 0;

    // Initialize tabs
    $("#tabs").tabs({
        // Add a close button to each tab except the first two fixed tabs
        beforeActivate: function (event, ui) {
            // Skip for the first two tabs (input and management)
            if (ui.newTab.index() < 2) return;

            // Add close button if not already present
            if (ui.newTab.find(".close-tab").length === 0) {
                const tabId = ui.newTab.attr("aria-controls");
                const closeButton = $('<span class="close-tab">×</span>');

                closeButton.click(function (e) {
                    e.stopPropagation();
                    closeTab(tabId);
                });

                ui.newTab.append(closeButton);
            }
        }
    });

    // Initialize sliders with two-way binding
    initializeSliders();

    // Set up form validation
    setupFormValidation();

    // Set up tab management
    setupTabManagement();

    // Generate initial table on page load
    generateTable(1, 10, 1, 10, "Initial Table");

    /**
     * Initializes jQuery UI sliders with two-way binding to input fields
     */
    function initializeSliders() {
        // Min Column Slider
        $("#minColSlider").slider({
            range: "min",
            min: -50,
            max: 50,
            value: 1,
            slide: function (event, ui) {
                $("#minCol").val(ui.value);
                // Trigger input event to update validation
                $("#minCol").trigger("input");
            }
        });

        // Max column slider
        $("#maxColSlider").slider({
            range: "min",
            min: -50,
            max: 50,
            value: 10,
            slide: function (event, ui) {
                $("#maxCol").val(ui.value);
                $("#maxCol").trigger("input");
            }
        });

        // Min row slider
        $("#minRowSlider").slider({
            range: "min",
            min: -50,
            max: 50,
            value: 1,
            slide: function (event, ui) {
                $("#minRow").val(ui.value);
                $("#minRow").trigger("input");
            }
        });

        // Max row slider
        $("#maxRowSlider").slider({
            range: "min",
            min: -50,
            max: 50,
            value: 10,
            slide: function (event, ui) {
                $("#maxRow").val(ui.value);
                $("#maxRow").trigger("input");
            }
        });

        // Set up two-way binding from input fields to sliders
        $("#minCol, #maxCol, #minRow, #maxRow").on("input", function () {
            const value = parseInt($(this).val()) || 0;
            const id = $(this).attr("id");

            // Update corresponding slider
            $(`#${id}Slider`).slider("value", value);

            // Trigger real-time validation only if plugin is available
            if (typeof $.fn.validate !== 'undefined') {
                $("#rangeForm").valid();
            }
        });
    }

    /**
     * Sets up jQuery validation for the form
     */
    function setupFormValidation() {
        // Check if jQuery validation plugin is loaded
        if (typeof $.fn.validate === 'undefined') {
            console.error('jQuery Validation plugin not loaded! Using fallback validation.');
            setupFallbackValidation();
            return;
        }

        $("#rangeForm").validate({
            rules: {
                minCol: {
                    required: true,
                    min: -50,
                    max: 50,
                    lessThanMaxCol: true
                },
                maxCol: {
                    required: true,
                    min: -50,
                    max: 50,
                    greaterThanMinCol: true
                },
                minRow: {
                    required: true,
                    min: -50,
                    max: 50,
                    lessThanMaxRow: true
                },
                maxRow: {
                    required: true,
                    min: -50,
                    max: 50,
                    greaterThanMinRow: true
                }
            },
            messages: {
                minCol: {
                    required: "Please enter a minimum column value",
                    min: "Minimum column value must be at least -50",
                    max: "Maximum column value cannot exceed 50",
                    lessThanMaxCol: "Minimum column must be less than maximum column"
                },
                maxCol: {
                    required: "Please enter a maximum column value",
                    min: "Minimum column value must be at least -50",
                    max: "Maximum column value cannot exceed 50",
                    greaterThanMinCol: "Maximum column must be greater than minimum column"
                },
                minRow: {
                    required: "Please enter a minimum row value",
                    min: "Minimum row value must be at least -50",
                    max: "Maximum row value cannot exceed 50",
                    lessThanMaxRow: "Minimum row must be less than maximum row"
                },
                maxRow: {
                    required: "Please enter a maximum row value",
                    min: "Minimum row value must be at least -50",
                    max: "Maximum row value cannot exceed 50",
                    greaterThanMinRow: "Maximum row must be greater than minimum row"
                }
            },
            errorPlacement: function (error, element) {
                error.insertAfter(element.parent());
            },
            submitHandler: function (form) {
                handleFormSubmission();
                return false; // Prevent default form submission
            }
        });

        // Add custom validation methods
        $.validator.addMethod("lessThanMaxCol", function (value, element) {
            const minCol = parseInt(value);
            const maxCol = parseInt($("#maxCol").val());
            return this.optional(element) || minCol <= maxCol;
        });

        $.validator.addMethod("greaterThanMinCol", function (value, element) {
            const minCol = parseInt($("#minCol").val());
            const maxCol = parseInt(value);
            return this.optional(element) || maxCol >= minCol;
        });

        $.validator.addMethod("lessThanMaxRow", function (value, element) {
            const minRow = parseInt(value);
            const maxRow = parseInt($("#maxRow").val());
            return this.optional(element) || minRow <= maxRow;
        });

        $.validator.addMethod("greaterThanMinRow", function (value, element) {
            const minRow = parseInt($("#minRow").val());
            const maxRow = parseInt(value);
            return this.optional(element) || maxRow >= minRow;
        });
    }

    /**
     * Fallback validation if jQuery validation plugin is not available
     */
    function setupFallbackValidation() {
        $("#rangeForm").on("submit", function (event) {
            event.preventDefault();

            // Get form values
            const minCol = parseInt($("#minCol").val());
            const maxCol = parseInt($("#maxCol").val());
            const minRow = parseInt($("#minRow").val());
            const maxRow = parseInt($("#maxRow").val());

            // Clear previous errors
            $(".error-message").remove();
            $("input").removeClass("error");

            let isValid = true;
            let errorMessage = "";

            // Validation checks
            if (isNaN(minCol) || isNaN(maxCol) || isNaN(minRow) || isNaN(maxRow)) {
                isValid = false;
                errorMessage = "All inputs must be valid numbers.";
                $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
            } else if (minCol < -50 || maxCol > 50 || minRow < -50 || maxRow > 50) {
                isValid = false;
                errorMessage = "All values must be between -50 and 50.";
                $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
            } else if (minCol > maxCol) {
                isValid = false;
                errorMessage = "Minimum column value must be less than or equal to maximum column value.";
                $("#minCol, #maxCol").addClass("error");
            } else if (minRow > maxRow) {
                isValid = false;
                errorMessage = "Minimum row value must be less than or equal to maximum row value.";
                $("#minRow, #maxRow").addClass("error");
            } else {
                // Check if range is too large
                const colRange = maxCol - minCol + 1;
                const rowRange = maxRow - minRow + 1;
                const totalCells = colRange * rowRange;

                if (totalCells > 10000) {
                    isValid = false;
                    errorMessage = `The table would be too large (${totalCells} cells). Please choose a smaller range.`;
                    $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
                } else if (colRange > 100 || rowRange > 100) {
                    isValid = false;
                    errorMessage = 'Table dimensions too large. Please keep each dimension under 100 values.';
                    $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
                }
            }

            if (isValid) {
                handleFormSubmission();
            } else {
                // Show error message
                const errorDiv = $('<div class="error-message"></div>').text(errorMessage);
                $("#rangeForm").append(errorDiv);
            }
        });
    }

    /**
     * Sets up tab management functionality
     */
    function setupTabManagement() {
        // Delete all tabs button
        $("#deleteAllTabs").click(function () {
            // Close all table tabs skip first two fixed tabs
            const tabs = $("#tabs ul li").slice(2);
            const tabIds = tabs.map(function () {
                return $(this).attr("aria-controls");
            }).get();

            tabIds.forEach(tabId => closeTab(tabId));
        });

        // Delete selected tabs button
        $("#deleteSelectedTabs").click(function () {
            $("#tabList input:checked").each(function () {
                const tabId = $(this).val();
                closeTab(tabId);
            });
        });
    }

    /**
     * Handles the form submission process
     */
    function handleFormSubmission() {
        // Get form values
        const minCol = parseInt($("#minCol").val());
        const maxCol = parseInt($("#maxCol").val());
        const minRow = parseInt($("#minRow").val());
        const maxRow = parseInt($("#maxRow").val());

        // Create tab label
        const tabLabel = `Table: C${minCol}-${maxCol} R${minRow}-${maxRow}`;

        // Generate table in a new tab
        generateTable(minCol, maxCol, minRow, maxRow, tabLabel);
    }

    /**
    Generates the multiplication table in a new tab
    minCol - Minimum column value
    maxCol - Maximum column value
    minRow - Minimum row value
    maxRow - Maximum row value
    tabLabel - Label for the tab
    */
    function generateTable(minCol, maxCol, minRow, maxRow, tabLabel) {
        // Create unique ID for the tab
        const tabId = `table-${++tabCounter}`;

        // Create tab content
        const tabContent = $('<div id="' + tabId + '"></div>');
        const tableContainer = $('<div class="table-container"></div>');

        // Create table element
        const table = createTable(minCol, maxCol, minRow, maxRow);
        tableContainer.append(table);
        tabContent.append(tableContainer);

        // Add the tab
        $("#tabs").append(tabContent);
        $("#tabs ul").append(
            $('<li><a href="#' + tabId + '">' + tabLabel + '</a></li>')
        );

        // Refresh tabs widget
        $("#tabs").tabs("refresh");

        // Activate the new tab
        $("#tabs").tabs("option", "active", $("#tabs ul li").length - 1);

        // Update tab management list
        updateTabList();

        // Log table generation for debugging
        console.log(`Table generated: Columns ${minCol}-${maxCol}, Rows ${minRow}-${maxRow}`);
    }

    /**
    Creates a multiplication table
    minCol - Minimum column value
    maxCol - Maximum column value
    minRow - Minimum row value
    maxRow - Maximum row value
    returns jQuery Table element
    */
    function createTable(minCol, maxCol, minRow, maxRow) {
        const table = $('<table></table>');

        // Create header row
        const headerRow = createHeaderRow(minCol, maxCol);
        table.append(headerRow);

        // Create table body
        createTableBody(table, minCol, maxCol, minRow, maxRow);

        return table;
    }

    /**
    Creates the header row with column values
    minCol - Minimum column value
    maxCol - Maximum column value
    returns {jQuery} Header row element
    */
    function createHeaderRow(minCol, maxCol) {
        const headerRow = $('<tr></tr>');

        // Add empty cell for top-left corner
        const emptyHeader = $('<th></th>');
        emptyHeader.text('x');
        emptyHeader.attr('title', 'Multiplication symbol');
        headerRow.append(emptyHeader);

        // Add column headers
        for (let col = minCol; col <= maxCol; col++) {
            const th = $('<th></th>');
            th.text(col);
            th.attr('title', `Multiply by ${col}`);
            headerRow.append(th);
        }

        return headerRow;
    }

    /**
    Creates the table body with multiplication results
    jQuery table - Table element
    minCol - Minimum column value
    maxCol - Maximum column value
    minRow - Minimum row value
    maxRow - Maximum row value
    */
    function createTableBody(table, minCol, maxCol, minRow, maxRow) {
        for (let row = minRow; row <= maxRow; row++) {
            const tr = $('<tr></tr>');

            // Add row header
            const rowHeader = $('<th></th>');
            rowHeader.text(row);
            rowHeader.attr('title', `Multiply ${row} by each column`);
            tr.append(rowHeader);

            // Add multiplication cells
            for (let col = minCol; col <= maxCol; col++) {
                const td = $('<td></td>');
                const product = row * col;
                td.text(product);
                td.attr('title', `${row} x ${col} = ${product}`);
                tr.append(td);
            }

            table.append(tr);
        }
    }

    /**
    Closes a specific tab
    tabId - ID of the tab to close
    */
    function closeTab(tabId) {
        // Remove the tab panel
        $(`#${tabId}`).remove();

        // Remove the tab navigation
        $(`#tabs ul li a[href="#${tabId}"]`).parent().remove();

        // Refresh tabs widget
        $("#tabs").tabs("refresh");

        // Update tab management list
        updateTabList();
    }

    // Updates the tab management list
    function updateTabList() {
        const tabList = $("#tabList");
        tabList.empty();

        // Get all table tabs (skip first two fixed tabs)
        const tabs = $("#tabs ul li").slice(2);

        if (tabs.length === 0) {
            tabList.append('<p>No tables generated yet.</p>');
            return;
        }

        tabs.each(function () {
            const tabId = $(this).attr("aria-controls");
            const tabLabel = $(this).find("a").text();

            const tabItem = $('<div class="tab-item"></div>');
            const checkbox = $('<input type="checkbox" value="' + tabId + '">');
            const label = $('<label>' + tabLabel + '</label>');
            const closeBtn = $('<button class="close-tab">Close</button>');

            closeBtn.click(function () {
                closeTab(tabId);
            });

            tabItem.append(checkbox);
            tabItem.append(label);
            tabItem.append(closeBtn);
            tabList.append(tabItem);
        });
    }

    // Expose functions to global scope for debugging
    window.multiplicationTable = {
        validateInputs: function () {
            if (typeof $.fn.validate !== 'undefined') {
                return $("#rangeForm").valid();
            }
            return true;
        },
        generateTable,
        handleFormSubmission
    };
});