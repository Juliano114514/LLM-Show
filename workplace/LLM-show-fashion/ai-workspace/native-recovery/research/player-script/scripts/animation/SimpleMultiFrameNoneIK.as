package animation
{
   import boneDepth.BoneDepthManager;
   import com.tencent.qqshow.bone.IEditorEngineAPI;
   import data.BoneString;
   import data.ClothesData;
   import data.PoseData;
   import drag.DragManagerSimple;
   import dressUp.DressUpManager;
   import dressUp.DressUpModel;
   import flash.display.Sprite;
   import flash.events.TimerEvent;
   import flash.utils.Timer;
   import flash.utils.setTimeout;
   
   public class SimpleMultiFrameNoneIK
   {
      
      public static const MAX_FRAMES:int = 6;
      
      public var loop:Boolean;
      
      public var duration:int;
      
      public var loopGap:int;
      
      public var client:Boolean;
      
      private var _playHead:int;
      
      private var _poseArray:Array;
      
      private var _timer:Timer;
      
      private var _dressUpManager:DressUpManager;
      
      private var _dragManager:DragManagerSimple;
      
      private var _armsZManager:BoneDepthManager;
      
      private var _api:IEditorEngineAPI;
      
      private var _sexType:Boolean;
      
      private var leftHand:int;
      
      private var rightHand:int;
      
      public function SimpleMultiFrameNoneIK(param1:IEditorEngineAPI, param2:DressUpManager, param3:DragManagerSimple, param4:BoneDepthManager)
      {
         super();
         this._api = param1;
         this._dressUpManager = param2;
         this._dragManager = param3;
         this._armsZManager = param4;
         this.loop = false;
         this.duration = 500;
         this.loopGap = 3000;
         this.client = false;
         this._playHead = 0;
         this._timer = null;
      }
      
      public function play() : void
      {
         if(this._poseArray == null || this._poseArray.length == 0)
         {
            return;
         }
         if(this._timer != null && this._timer.running == true)
         {
            return;
         }
         if(this._timer != null && this._playHead > 0)
         {
            this._timer.start();
            return;
         }
         if(this._timer == null)
         {
            this._timer = new Timer(this.duration,MAX_FRAMES);
            this._timer.addEventListener(TimerEvent.TIMER,this.onTimer,false,0,true);
            this._timer.start();
         }
         this._playHead = 1;
      }
      
      public function pause() : void
      {
         if(this._timer != null)
         {
            this._timer.stop();
         }
      }
      
      public function stop() : void
      {
         if(this._timer != null)
         {
            this._timer.stop();
            this._timer.removeEventListener(TimerEvent.TIMER,this.onTimer);
            this._timer = null;
         }
         this._playHead = 0;
      }
      
      public function stopAtFirst() : void
      {
         this.stop();
         if(this._playHead != 1)
         {
            this.changePose(0);
         }
      }
      
      public function set poseArray(param1:*) : void
      {
         var _loc2_:Array = null;
         var _loc3_:String = null;
         if(param1 == null)
         {
            if(this._poseArray != null)
            {
               this._poseArray.splice(0);
            }
            return;
         }
         if(param1 is String)
         {
            _loc2_ = (param1 as String).split("@");
            if(_loc2_ == null || _loc2_.length == 1)
            {
               return;
            }
            param1 = _loc2_;
         }
         if(param1 is Array)
         {
            this._poseArray = new Array();
            for each(_loc3_ in param1)
            {
               if(!(_loc3_ == "" || _loc3_ == null))
               {
                  this._poseArray.push(new PoseData(_loc3_));
               }
            }
         }
      }
      
      public function set sexType(param1:Boolean) : void
      {
         this._sexType = param1;
      }
      
      private function onTimer(param1:TimerEvent) : void
      {
         if(this._playHead <= this._poseArray.length)
         {
            this.changePose(this._playHead - 1);
         }
         ++this._playHead;
         this.loopPlay();
      }
      
      private function loopPlay() : void
      {
         if(this._timer.currentCount == this._timer.repeatCount || this._playHead > this._poseArray.length)
         {
            this._timer.reset();
            if(this.loop == true)
            {
               setTimeout(function():void
               {
                  if(_timer != null)
                  {
                     _timer.start();
                     _playHead = 1;
                  }
               },this.loopGap);
            }
            else
            {
               this.stop();
               setTimeout(function():void
               {
                  stopAtFirst();
               },this.duration);
            }
         }
      }
      
      private function changePose(param1:int) : void
      {
         var _loc4_:String = null;
         if(this.client == false)
         {
            this._dressUpManager.updateClothesPos(true,false);
         }
         var _loc2_:PoseData = this._poseArray[param1] as PoseData;
         var _loc3_:Array = _loc2_.xyaList.concat();
         this._dragManager.importPose(_loc2_);
         _loc2_.xyaList = _loc3_;
         this._armsZManager.initDepth(_loc2_);
         if(_loc2_.leftString != null && _loc2_.leftString != "")
         {
            _loc4_ = this.checkSameHand(_loc2_.leftString);
            if(_loc4_ != null && _loc4_ != "")
            {
               this.putOnClothe(null,_loc4_);
            }
         }
         this._dressUpManager.updateClothesPos(false,false);
      }
      
      protected function putOnClothe(param1:Array, param2:String) : void
      {
         var _loc3_:int = 0;
         var _loc4_:Object = null;
         var _loc5_:Array = null;
         var _loc6_:ClothesData = null;
         var _loc7_:int = 0;
         var _loc8_:BoneString = null;
         if((param1 == null || param1.length == 0) && (param2 == null || param2 == ""))
         {
            throw new ArgumentError("Both clothe parameters are Null.");
         }
         if(param1 != null)
         {
            _loc3_ = int(param1.length);
            _loc4_ = null;
            _loc5_ = [];
            _loc6_ = null;
            _loc7_ = 0;
            while(_loc7_ < _loc3_)
            {
               _loc4_ = param1[_loc7_] as Object;
               if(_loc4_ != null)
               {
                  _loc6_ = new ClothesData(_loc4_["id"].toString(),_loc4_["magicNumber"].toString());
                  _loc6_.clothesType = _loc6_.mappingType(_loc6_.originalType);
                  _loc6_.content = _loc4_["viewer"]["contentLoaderInfo"]["content"] as Sprite;
                  _loc5_.push(_loc6_);
               }
               _loc7_++;
            }
            if(this._dressUpManager != null)
            {
               this._dressUpManager.changeClothes(_loc5_,true,this._sexType);
            }
         }
         else if(this._api)
         {
            _loc8_ = new BoneString("");
            _loc8_.parseClothe(param2);
            this._api.loadItems(_loc8_.clothes);
         }
      }
      
      private function checkSameHand(param1:String) : String
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc2_:Array = param1.split("_");
         var _loc5_:String = "";
         if(_loc2_[1] == DressUpModel.HAND_LEFT)
         {
            _loc3_ = int(_loc2_[0]);
         }
         else
         {
            _loc4_ = int(_loc2_[0]);
         }
         if(_loc2_[3] == DressUpModel.HAND_LEFT)
         {
            _loc3_ = int(_loc2_[2]);
         }
         else
         {
            _loc4_ = int(_loc2_[2]);
         }
         if(_loc3_ != this.leftHand)
         {
            _loc5_ += _loc3_ + "_" + DressUpModel.HAND_LEFT;
            this.leftHand = _loc3_;
         }
         if(_loc4_ != this.rightHand)
         {
            if(_loc5_ != "")
            {
               _loc5_ += "_";
            }
            _loc5_ += _loc4_ + "_" + DressUpModel.HAND_RIGHT;
            this.rightHand = _loc4_;
         }
         return _loc5_;
      }
   }
}

