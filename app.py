import json
import os
from datetime import datetime
from flask import Flask, render_template, request, redirect, url_for, flash

app = Flask(__name__)
app.secret_key = "secret_event_key"
DATA_FILE = 'data.json'

# Helper function: Load data
def load_data():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, 'r') as f:
            events = json.load(f)
            # REPAIR LOGIC: Ensure old events have new fields
            for e in events:
                if 'priority' not in e: e['priority'] = 'Medium'
                if 'completed' not in e: e['completed'] = False
            return events
    except (json.JSONDecodeError, IOError):
        return []

# Helper function: Save data
def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=4)

@app.route('/')
def index():
# 1. Load the data from JSON
    events = load_data()
    
    # 2. Statistics Calculation
    total_events = len(events)
    completed_count = len([e for e in events if e.get('completed')])
    
    # Category Stats
    work_count = len([e for e in events if e.get('category') == 'Work'])
    personal_count = len([e for e in events if e.get('category') == 'Personal'])
    
    # Calculate Progress Percentage
    progress = int((completed_count / total_events) * 100) if total_events > 0 else 0
    
    stats = {
        "total": total_events,
        "completed": completed_count,
        "work": work_count,
        "personal": personal_count,
        "latest": events[-1]['title'] if events else "None"
    }

    # 3. Smart Sorting Logic
    # We want: 1st Incomplete tasks, 2nd High Priority, 3rd by Date
    priority_order = {'High': 0, 'Medium': 1, 'Low': 2}
    
    events.sort(key=lambda x: (
        x.get('completed', False),                # False (0) comes before True (1)
        priority_order.get(x.get('priority'), 1), # High (0) comes before Low (2)
        x.get('date', '')                         # Earlier dates first
    ))

    # 4. Return the template with all variables
    return render_template(
        'index.html', 
        events=events, 
        stats=stats, 
        progress=progress
    )

@app.route('/create', methods=['GET', 'POST'])
def create():
    if request.method == 'POST':
        # 1. Grab all data from the form
        title = request.form.get('title')
        date = request.form.get('date')
        # This is the line that was likely missing or wrong:
        category = request.form.get('category') 
        priority = request.form.get('priority')
        details = request.form.get('details')

        events = load_data()
        
        # 2. Add the NEW event dictionary
        new_event = {
            "id": len(events) + 1 if events else 1,
            "title": title,
            "date": date,
            "category": category, # Saving the category here!
            "priority": priority,
            "details": details,
            "completed": False
        }
        
        events.append(new_event)
        save_data(events)
        
        flash("Event created successfully!", "success")
        return redirect(url_for('index'))
    
    return render_template('event_form.html', title="Create Event")

@app.route('/toggle/<int:event_id>')
def toggle_complete(event_id):
    events = load_data()
    for e in events:
        if e['id'] == event_id:
            e['completed'] = not e.get('completed', False)
            break
    save_data(events)
    return redirect(url_for('index'))

@app.route('/export')
def export_data():
    events = load_data()
    content = "YOUR EVENT PLANNER EXPORT\n" + "="*30 + "\n"
    
    for e in events:
        # .get('key', 'default_value') prevents KeyErrors
        status = "[DONE]" if e.get('completed') else "[PNDG]"
        prio = e.get('priority', 'Medium') # Default to Medium if missing
        date = e.get('date', 'No Date')
        
        content += f"{status} {e['title']} | Date: {date} | Priority: {prio}\n"
    
    from flask import Response
    return Response(
        content, 
        mimetype="text/plain", 
        headers={"Content-disposition": "attachment; filename=my_events.txt"}
    )
@app.route('/update/<int:event_id>', methods=['GET', 'POST'])
def update(event_id):
    events = load_data()
    # 1. Find the specific event in the list
    event = next((e for e in events if e['id'] == event_id), None)
    
    if not event:
        flash("Event not found!", "danger")
        return redirect(url_for('index'))

    if request.method == 'POST':
        # 2. Modify the EXISTING dictionary in the list
        event['title'] = request.form.get('title')
        event['date'] = request.form.get('date')
        event['category'] = request.form.get('category')
        event['details'] = request.form.get('details')
        event['priority'] = request.form.get('priority')
        
        # 3. Save the whole list (which now contains the modified event)
        save_data(events)
        
        flash("Event updated successfully!", "info")
        return redirect(url_for('index'))

    return render_template('event_form.html', event=event, title="Edit Event")

@app.route('/delete/<int:event_id>')
def delete(event_id):
    events = load_data()
    updated_events = [e for e in events if e['id'] != event_id]
    
    if len(events) == len(updated_events):
        flash("Error: Could not find event to delete.", "danger")
    else:
        save_data(updated_events)
        flash("Event deleted successfully.", "warning")
        
    return redirect(url_for('index'))

if __name__ == '__main__':
    app.run(debug=True)