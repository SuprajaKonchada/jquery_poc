$(document).ready(function () {

    var tasks = [
        { id: 1, text: 'Read jQuery documentation', priority: 'low', done: true },
        { id: 2, text: 'Build the To-Do dashboard', priority: 'high', done: false },
        { id: 3, text: 'Write event handling code', priority: 'medium', done: false },
    ];
    var nextId = 4;

    var $taskList = $('#task-list');
    var $taskInput = $('#task-input');
    var $prioritySel = $('#priority-selection');
    var $addBtn = $('#add-btn');
    var $emptyMsg = $('#empty-msg');

    // Set today's date
    var today = new Date().toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    $('#date-label').text(today);

    // Build one task card element
    function buildCard(task) {
        var badgeClass = 'badge-' + task.priority;
        var badgeLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

        var $card = $('<div class="task-card"></div>');
        $card.attr('data-id', task.id);
        $card.html(
            '<button class="done-btn ' + (task.done ? 'is-done' : '') + '"></button>' +
            '<span class="task-text ' + (task.done ? 'done' : 'pending') + '">' + task.text + '</span>' +
            '<span class="badge ' + badgeClass + '">' + badgeLabel + '</span>' +
            '<button class="del-btn">Delete</button>'
        );
        return $card;
    }

    // Render all tasks into the list
    function renderTasks() {
        $taskList.find('.task-card').remove();
        if (tasks.length === 0) {
            $emptyMsg.show();
            return;
        }

        $emptyMsg.hide();

        $.each(tasks, function (i, task) {
            var $card = buildCard(task);
            $taskList.append($card);
            $card.hide().slideDown(200);
        });

        updateStatus();
    }

    function updateStatus() {
        var total = tasks.length;
        var done = tasks.filter(function (t) { return t.done; }).length;
        var pending = total - done;
        var percentage = total > 0 ? Math.round((done / total) * 100) : 0;

        $('#total-tasks-count').text(total);
        $('#completed-tasks-count').text(done);
        $('#pending-tasks-count').text(pending);
        $('#percentage-label').text(percentage + '%');

        $('#progress-fill').stop(true).animate({ width: percentage + '%' }, 500);
    }

    // Click event on Add button
    $addBtn.on('click', function () {
        addTask();
    });

    $taskInput.on('keypress', function (e) {
        if (e.which === 13) {
            addTask();
        }
    });

    $taskInput.on('keyup', function () {
        var val = $(this).val().trim();

        if (val.length === 0) {
            $('#task-error').fadeIn(150);
            $(this).css('border-color', '#e24b4a');
        } else {
            $('#task-error').fadeOut(150);
            $(this).css('border-color', '');
        }
    });

    $taskList.on('click', '.done-btn', function () {
        var $card = $(this).closest('.task-card');
        var id = parseInt($card.attr('data-id'));
        var task = tasks.find(function (t) { return t.id === id; });

        task.done = !task.done;
        $card.attr('data-done', task.done);

        $(this).toggleClass('is-done', task.done);
        var $text = $card.find('.task-text');

        $text.toggleClass('done', task.done);
        $text.toggleClass('pending', !task.done);

        $card.fadeTo(100, 0.3).fadeTo(250, 1);

        updateStatus();
        showToast(task.done ? 'Marked as done' : 'Marked as pending', 
          task.done ? 'success' : 'warning');
    });

    // Delegated event — delete task when Delete button clicked
    $taskList.on('click', '.del-btn', function (e) {
        e.stopPropagation();
        var $card = $(this).closest('.task-card');
        var id = parseInt($card.attr('data-id'));

        $card.slideUp(220, function () {
            $(this).remove();
            tasks = tasks.filter(function (t) { return t.id !== id; });
            updateStatus();
            if (tasks.length === 0) $emptyMsg.fadeIn(200);
            showToast('Task deleted', 'error');
        });
    });

    function showToast(message, type) {
        var $toast = $('#toast');

        $toast.removeClass('toast-success toast-error toast-warning');
        if (type === 'success') {
            $toast.addClass('toast-success');
        } else if (type === 'error') {
            $toast.addClass('toast-error');
        } else if (type === 'warning') {
            $toast.addClass('toast-warning');
        }

        $toast
            .stop(true)
            .text(message)
            .fadeIn(200)
            .delay(4000)
            .fadeOut(350);
    }

    // Shake input when empty submit is attempted
    function shakeInput() {
        $taskInput
            .stop(true)
            .animate({ paddingLeft: '18px' }, 60)
            .animate({ paddingLeft: '8px' }, 60)
            .animate({ paddingLeft: '16px' }, 60)
            .animate({ paddingLeft: '12px' }, 60);
    }

    function addTask() {
        var text = $taskInput.val().trim();
        var priority = $prioritySel.val();

        if (text === '') {
            shakeInput();
            $('#task-error').fadeIn(150);
            $taskInput.css('border-color', '#e24b4a');
            return;
        }

        var task = { id: nextId++, text: text, priority: priority, done: false };
        tasks.push(task);

        var $card = buildCard(task);
        $emptyMsg.hide();
        $taskList.append($card);
        $card.hide().slideDown(250);

        $taskInput.val('').focus();
        updateStatus();
        showToast('Task added!', 'success');
    }

    renderTasks();

});
