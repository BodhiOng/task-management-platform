import { EventsService } from './events.service.js';
import { TrackedEventName } from './event-name.js';

describe('EventsService', () => {
  it('stores event context and removes sensitive metadata', async () => {
    const repository = {
      create: vi.fn((input) => input),
      save: vi.fn().mockResolvedValue(undefined),
    };
    const service = new EventsService(repository as never);

    await service.record({
      name: TrackedEventName.LOGGED_IN,
      userId: 'user-1',
      sessionId: 'session-1',
      route: '/login',
      metadata: {
        source: 'frontend',
        password: 'should-not-store',
        nested: { token: 'should-not-store', taskId: 'task-1' },
      },
    });

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: TrackedEventName.LOGGED_IN,
        user: { id: 'user-1' },
        sessionId: 'session-1',
        route: '/login',
        metadata: {
          source: 'frontend',
          nested: { taskId: 'task-1' },
        },
      }),
    );
    expect(repository.save).toHaveBeenCalled();
  });
});
