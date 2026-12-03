package com.tencent.qqshow.core
{
   import animation.SimpleMultiFrameNoneIK;
   import boneDepth.BoneDepthManager;
   import com.tencent.qqshow.controls.DressUpManager;
   import com.tencent.qqshow.controls.MakeUpColorFaceString;
   import com.tencent.qqshow.controls.MakeUpColorFaceXML;
   import com.tencent.qqshow.data.bone.BoneImageData;
   import data.ClothesData;
   import data.PoseData;
   import drag.DragManagerSimple;
   import face.MakeUpColorFace;
   import flash.display.MovieClip;
   import flash.display.Sprite;
   import flash.events.Event;
   import nudeModel.SkinManager;
   
   public class BoneView extends GroupView
   {
      
      public static const XML_FORMAT:int = 1;
      
      public static const STRING_FORMAT:int = 2;
      
      private var _dragManager:DragManagerSimple;
      
      private var _dressUpManager:DressUpManager;
      
      private var _boneDepthManager:BoneDepthManager;
      
      private var _headGroup:GroupView;
      
      private var _backHair:View;
      
      private var _clothesArray:Array;
      
      private var _skinIns:Sprite;
      
      private var _sex:Boolean;
      
      private var _frontItemsView:GroupView;
      
      private var _backItemsView:GroupView;
      
      private var _makeUpColorFace:MakeUpColorFace;
      
      private var _boneImageData:BoneImageData;
      
      private var _skinManager:SkinManager;
      
      private var _dataFormat:int = 1;
      
      private var _animation:SimpleMultiFrameNoneIK;
      
      public function BoneView(param1:int)
      {
         super();
         this._dataFormat = param1;
         this.addEventListener(Event.COMPLETE,this.AfterCompleteHandler);
      }
      
      override public function launch() : void
      {
         super.launch();
      }
      
      public function initSkin(param1:Sprite, param2:Boolean) : void
      {
         this._skinIns = param1;
         this._skinManager = new SkinManager();
         this._skinManager.init(this._skinIns);
         this._skinIns.scaleX = this._skinIns.scaleY = 0.5;
         this._skinIns.x = 70;
         this._skinIns.y = 115;
         this._sex = param2;
         this._dragManager = new DragManagerSimple(param2,this._skinManager);
         this._dragManager.disableDrag();
         this._dressUpManager = new DressUpManager(null,this._skinManager);
         this._boneDepthManager = new BoneDepthManager(this._dressUpManager,this._skinManager);
         if(this._dataFormat == XML_FORMAT)
         {
            this._makeUpColorFace = new MakeUpColorFaceXML(this._dressUpManager);
         }
         else if(this._dataFormat == STRING_FORMAT)
         {
            this._makeUpColorFace = new MakeUpColorFaceString(this._dressUpManager);
         }
      }
      
      public function setPose(param1:PoseData) : void
      {
         this._dragManager.importPose(param1);
         this._boneDepthManager.initDepth(param1);
      }
      
      private function AfterCompleteHandler(param1:Event) : void
      {
         var _loc2_:int = 0;
         var _loc3_:ClothesData = null;
         param1.stopPropagation();
         this.removeEventListener(Event.COMPLETE,this.AfterCompleteHandler);
         var _loc4_:Array = [];
         if(Boolean(this._boneImageData) && Boolean(this._makeUpColorFace))
         {
            this._makeUpColorFace.initFaceColors(this._boneImageData.faceItems);
         }
         _loc2_ = 0;
         while(_loc2_ < this._clothesArray.length)
         {
            _loc3_ = new ClothesData((this._clothesArray[_loc2_] as View).id.toString(),(this._clothesArray[_loc2_] as View).layer.toString());
            _loc3_.content = (this._clothesArray[_loc2_] as View).ldr.content as MovieClip;
            _loc4_.push(_loc3_);
            _loc2_++;
         }
         this._dressUpManager.changeClothes(_loc4_,false,this._sex);
         if(this._backItemsView)
         {
            addChild(this._backItemsView);
         }
         addChild(this._skinIns);
         this._headGroup.x = -140;
         this._headGroup.y = -206;
         this._dressUpManager.faceContainer.addChild(this._headGroup);
         if(this._backHair)
         {
            this._dressUpManager.backHairContainer.addChild(this._backHair);
            this._backHair.x -= 140;
            this._backHair.y -= 206;
         }
         this._makeUpColorFace.changeColors();
         this._dressUpManager.updateClothesPos(false,false);
         if(this._frontItemsView)
         {
            addChild(this._frontItemsView);
         }
         this.playAnimation();
         this.dispatchEvent(new Event(Event.COMPLETE));
      }
      
      private function playAnimation() : void
      {
         if(this._animation == null)
         {
            this._animation = new SimpleMultiFrameNoneIK(null,this._dressUpManager,this._dragManager,this._boneDepthManager);
            this._animation.loop = true;
         }
         this._animation.poseArray = this._boneImageData.poses;
         this._animation.play();
      }
      
      public function set headGroup(param1:GroupView) : void
      {
         this._headGroup = param1;
         this.addChild(this._headGroup);
      }
      
      public function set backHair(param1:View) : void
      {
         this._backHair = param1;
         this.addChild(this._backHair);
      }
      
      public function set clothesArray(param1:Array) : void
      {
         this._clothesArray = param1;
      }
      
      public function get frontItemsView() : GroupView
      {
         if(!this._frontItemsView)
         {
            this._frontItemsView = new GroupView();
            addChild(this._frontItemsView);
         }
         return this._frontItemsView;
      }
      
      public function get backItemsView() : GroupView
      {
         if(!this._backItemsView)
         {
            this._backItemsView = new GroupView();
            addChild(this._backItemsView);
         }
         return this._backItemsView;
      }
      
      public function set boneImageData(param1:BoneImageData) : void
      {
         this._boneImageData = param1;
      }
   }
}

