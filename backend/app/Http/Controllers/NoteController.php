<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class NoteController extends Controller
{
    /**
     * List the logged-in user's notes, newest first.
     */
    public function index(Request $request): JsonResponse
    {
        $notes = $request->user()->notes()->latest('updated_at')->latest('id')->get();

        return response()->json($notes->map(fn (Note $note) => $this->format($note)));
    }

    /**
     * Create a note for the logged-in user.
     */
    public function store(Request $request): JsonResponse
    {
        $note = $request->user()->notes()->create($this->validateNote($request));

        return response()->json($this->format($note), 201);
    }

    /**
     * Update one of the logged-in user's notes.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $note = $this->findOwnedNote($request, $id);

        $note->update($this->validateNote($request));

        return response()->json($this->format($note));
    }

    /**
     * Delete one of the logged-in user's notes.
     */
    public function destroy(Request $request, int $id): Response
    {
        $this->findOwnedNote($request, $id)->delete();

        return response()->noContent();
    }

    /**
     * Validate the note fields from the request.
     *
     * @return array<string, mixed>
     */
    private function validateNote(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
        ]);
    }

    /**
     * Find a note that belongs to the logged-in user, or respond with 404.
     */
    private function findOwnedNote(Request $request, int $id): Note
    {
        $note = $request->user()->notes()->whereKey($id)->first();

        abort_if($note === null, 404, 'Note not found.');

        return $note;
    }

    /**
     * Shape a note for the JSON response.
     *
     * @return array<string, mixed>
     */
    private function format(Note $note): array
    {
        return [
            'id' => $note->id,
            'title' => $note->title,
            'content' => $note->content,
            'created_at' => $note->created_at,
            'updated_at' => $note->updated_at,
        ];
    }
}
