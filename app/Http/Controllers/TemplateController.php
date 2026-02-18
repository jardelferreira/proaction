<?php

namespace App\Http\Controllers;

use App\Models\Template;
use App\Models\Certificate;
use Spatie\Browsershot\Browsershot;
use App\Http\Requests\StoreTemplateRequest;
use App\Http\Requests\UpdateTemplateRequest;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class TemplateController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTemplateRequest $request)
    {
        // $template = new Template();
        // return $template->extractTemplateVariables($request->schema);
        // return [
        //     'name' => $request->schema['name'],
        //     'schema' => $request->schema
        // ];
        // return $request;
        try {

            $template =  Template::updateOrCreate(
                ['name' => $request->schema['name']],
                ['schema' => $request->schema]
            );
            return $template;
        } catch (\Throwable $e) {

            return response()->json([
                'error' => true,
                'message' => $e->getMessage(),
            ], 500);
        }

        // return redirect()->back();
    }

    /**
     * Display the specified resource.
     */
    public function show(Template $template)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Template $template)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTemplateRequest $request, Template $template)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Template $template)
    {
        //
    }

    public function export()
    {
        $template = Template::first();
        // return$template->toJson();
        // return view('certificates.render', [
        //     'template' => $template,
        //     'data' => $template->schema['variableDefaults'],
        // ]);
        $html = view('certificates.render', [
            'template' => $template,
            'data' => $template->schema['variableDefaults'],
        ])->render();

        $pdf = Browsershot::html($html)
            ->emulateMedia('screen')
            ->setChromePath('/usr/bin/chromium')
            ->noSandbox()
            ->showBackground()
            ->windowSize(
                $template->schema['width'],
                $template->schema['height']
            )
            ->paperSize(
                $template->schema['width'] / 96,
                $template->schema['height'] / 96,
                'in'
            )
            ->margins(0, 0, 0, 0)
            ->pdf();



        return response($pdf)
            ->header('Content-Type', 'application/pdf');
    }

    public function templates (){
        return response()->json(Template::all()->pluck('schema'));
    }

    public function template(Template $template)
    {
        return response()->json($template->schema);
    }

    public function filterFunctions($var){
        return strpos($var, '#') === false;
    }

    public function batchUpload(Request $request, Template $template)
    {
        try {
            $request->validate([
                'file' => 'required|file|mimes:csv,txt,xlsx,xls,ods'
            ]);

            $file = $request->file('file');
            return response()->json($template->validateSpreadsheet($file));
        } catch (\Throwable $e) {
            return response()->json([
                'error' => true,
                'message' => $e->getMessage(),
            ], 400);
        }
    }

}
