insert into public.services (title, description, capabilities, image_url)
values
  ('Creative Concepts', 'We shape ideas, visual language and audience journeys.', array['Concept development','Creative direction','Experience design'], '/assets/work-samsung.jpg'),
  ('Content Production', 'Original visual and motion content for large-format environments.', array['Motion design','Video production','LED & screen content'], '/assets/work-ubl.jpg'),
  ('Technical Production', 'Reliable engineering, integration and execution from planning to show day.', array['Systems design','Lighting & audio','Show control'], '/assets/work-momentum.jpg'),
  ('Projections', 'Architectural and spatial projection mapping with precise content alignment.', array['Projection mapping','Architectural content','On-site calibration'], '/assets/work-quaid.jpg')
on conflict do nothing;
